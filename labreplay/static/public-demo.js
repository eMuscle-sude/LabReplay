"use strict";

// Only the static distribution loads this adapter. Keep each visit in its own tab.
window.labDemo = (() => {
  const key = "labreplay.demo.optics.v1";
  const card = JSON.parse(document.getElementById("sample-card").textContent);

  function status(data) {
    const readings = data.timeline.filter(r => r.status==="confirmed" && !r.params.frame_only);
    const count = 14 + readings.length;
    return {...data, readings, count, batch_id:"OP-024", pineacam:false,
      pending:data.timeline.find(r => r.status==="pending_confirmation") || null,
      target:count<21 ? {angle:15*Math.floor(count/3), repeat:count%3+1} : null};
  }

  function request(action, {version, value, reported, voice, note}={}) {
    const data = JSON.parse(sessionStorage.getItem(key)) || {version:0, timeline:[], closed_at:null};
    const state = status(data);
    if (!action) return state;
    if (version!==data.version) throw new Error("记录已更新，请刷新后再核对");
    const now = new Date().toISOString();
    const {pending, target} = state;
    if (action==="resume" && data.closed_at) data.closed_at = null;
    else if (data.closed_at) throw new Error("请先恢复本轮记录");
    else if (action==="finish") data.closed_at = now;
    else if (!target) throw new Error("21 次读数已记录完毕");
    else {
      const params = {...target, unit:"lx", quantity:"illuminance"};
      if (reported) {
        const match = /^([0-9]+(?:\.[0-9]+)?)\s*(?:lx|lux|勒克斯)?$/i.exec(reported);
        if (!match || !Number.isFinite(+match[1])) throw new Error("请只输入一个非负照度读数");
        Object.assign(params,{reported_value:+match[1], reported_text:reported, reported_by:voice?"voice":"text"});
      }
      const row = {params, event_id:"EV"+String(data.timeline.length+1).padStart(3,"0"),
        recorded_at:now, source:"user_text", status:"confirmed", check:"single", ocr_candidates:{}};
      if (action==="sample" && !pending) {
        data.timeline.push({...row, source:"pineacam_sample", status:"pending_confirmation",
          photo_attachment:card, ocr_candidates:{value:205, unit:"lx"},
          check:!reported?"single":params.reported_value===205?"match":"conflict"});
      } else if (action==="pair" && pending && reported && pending.params.reported_value==null) {
        Object.assign(pending.params,params);
        pending.check = params.reported_value===205?"match":"conflict";
      } else if (pending && (action==="pin" || action==="discard")) {
        pending.status = action==="pin"?"confirmed":"rejected";
        pending.params.frame_only = action==="pin";
        pending.reviewed_at = now;
      } else if (action==="confirm") {
        if (!/^[0-9]+(?:\.[0-9]+)?$/.test(value) || !Number.isFinite(+value)) throw new Error("请核对读数");
        if (pending?.check==="conflict" && !note?.trim()) throw new Error("请填写复核依据");
        if (pending) Object.assign(pending,{status:"confirmed", reviewed_at:now, review_note:note});
        else data.timeline.push(row);
        (pending || row).params.value = +value;
      } else throw new Error("请先核对当前读数");
    }
    data.version++;
    sessionStorage.setItem(key,JSON.stringify(data));
    return status(data);
  }

  return {request};
})();
