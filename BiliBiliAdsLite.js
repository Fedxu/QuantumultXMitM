/***********************************************
> 应用名称：B站去广告脚本（极简自用版）
> 当前仅保留：开屏广告跳过
***********************************************/

const version = 'V1.0.0-minimal';

let body = $response.body;

if (body) {
  if (/^https?:\/\/app\.bilibili\.com\/x\/v2\/splash\/list/.test($request.url)) {
    try {
      let obj = JSON.parse(body);
      if (obj.data && obj.data.list) {
        for (let item of obj.data.list) {
          item.duration = 0;
          item.begin_time = 2240150400;
          item.end_time = 2240150400;
        }
      }
      if (obj.data && obj.data.show) {
        for (let item of obj.data.show) {
          item.duration = 0;
          item.stime = 2240150400;
          item.etime = 2240150400;
        }
      }
      body = JSON.stringify(obj);
    } catch (e) {
      console.log('bilibili openad: ' + e);
    }
    $done({ body });
  } else {
    $done({});
  }
} else {
  $done({});
}
