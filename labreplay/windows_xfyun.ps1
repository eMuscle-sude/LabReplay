$ErrorActionPreference = 'Stop'
$ProgressPreference = 'SilentlyContinue'
[Console]::OutputEncoding = [Text.UTF8Encoding]::new($false)
$client = [Net.WebSockets.ClientWebSocket]::new()
$limit = [Threading.CancellationTokenSource]::new(29000)
$chunk = [byte[]]::new(16384)
$buffer = [ArraySegment[byte]]::new($chunk)
$total = 0

function Read-XfyunEvent {
    $message = [IO.MemoryStream]::new()
    try {
        do {
            $result = $client.ReceiveAsync($buffer, $limit.Token).GetAwaiter().GetResult()
            $script:total += $result.Count
            if ($script:total -gt 1048576 -or $result.MessageType -eq 'Close') { exit 42 }
            $message.Write($chunk, 0, $result.Count)
        } until ($result.EndOfMessage)
        $bytes = $message.ToArray()
        $eventData = [Text.Encoding]::UTF8.GetString($bytes) | ConvertFrom-Json
        [Console]::WriteLine([Convert]::ToBase64String($bytes))
        return $eventData
    } finally {
        $message.Dispose()
    }
}

try {
    $request = [Console]::ReadLine() | ConvertFrom-Json
    $audio = [bool]$request.bearer
    if ($audio) {
        $client.Options.SetRequestHeader('Authorization', 'Bearer ' + $request.bearer)
    }
    $null = $client.ConnectAsync([Uri]$request.url, $limit.Token).GetAwaiter().GetResult()
    if ($audio) {
        $first = Read-XfyunEvent
        if ($first.type -eq 'error') { exit 0 }
        if ($first.type -ne 'session.created') { exit 42 }
    }
    while ($null -ne ($line = [Console]::ReadLine())) {
        $frame = [ArraySegment[byte]]::new([Text.Encoding]::UTF8.GetBytes($line))
        $null = $client.SendAsync($frame, [Net.WebSockets.WebSocketMessageType]::Text, $true, $limit.Token).GetAwaiter().GetResult()
        if ($audio) { Start-Sleep -Milliseconds 40 }
    }
    do {
        $reply = Read-XfyunEvent
        if ($audio) {
            $done = $reply.type -in ('error', 'response.done')
        } else {
            $done = $reply.header.code -ne 0 -or $reply.payload.choices.status -eq 2
        }
    } until ($done)
    if ($client.State -eq 'Open') {
        $null = $client.CloseOutputAsync([Net.WebSockets.WebSocketCloseStatus]::NormalClosure, '', $limit.Token).GetAwaiter().GetResult()
    }
} catch {
    if ($limit.IsCancellationRequested) { exit 43 }
    if ($_.Exception.ToString() -match '\b(401|403)\b') { exit 41 }
    exit 40
} finally {
    $client.Dispose()
    $limit.Dispose()
}
