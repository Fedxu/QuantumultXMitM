/***********************************************
> 应用名称：B站去广告脚本（极简自用版）
> 当前保留：
> 1. 跳过开屏广告
> 2. 移除主页顶部滚动推荐（banner_item）
> 3. 移除底部导航栏「会员购」按钮
***********************************************/

const version = 'V1.1.0-minimal';

let body = $response.body;

if (body) {
  switch (true) {
    // 1. 开屏广告跳过
    case /^https?:\/\/app\.bilibili\.com\/x\/v2\/splash\/list/.test($request.url):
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
      break;

    // 2. 移除主页顶部滚动推荐（仅过滤 banner_item，保留其他推荐流内容）
    case /^https?:\/\/app\.bilibili\.com\/x\/v2\/feed\/index\?/.test($request.url):
      try {
        let obj = JSON.parse(body);
        if (obj.data && Array.isArray(obj.data.items)) {
          obj.data.items = obj.data.items.filter(item => !item.hasOwnProperty('banner_item'));
        }
        body = JSON.stringify(obj);
      } catch (e) {
        console.log('bilibili index banner: ' + e);
      }
      break;

    // 3. 移除底部导航栏「会员购」按钮（不改动顶部 Tab、右上角及底部投稿等其他按钮）
    case /^https?:\/\/app\.bilibili\.com\/x\/resource\/show\/tab/.test($request.url):
      try {
        let obj = JSON.parse(body);
        if (obj.data && Array.isArray(obj.data.bottom)) {
          obj.data.bottom = obj.data.bottom.filter(
            item =>
              !item.uri?.includes('mall') &&
              !item.name?.includes('会员购') &&
              !item.name?.includes('會員購')
          );
        }
        body = JSON.stringify(obj);
      } catch (e) {
        console.log('bilibili bottom mall: ' + e);
      }
      break;

    default:
      $done({});
  }
  $done({ body });
} else {
  $done({});
}
