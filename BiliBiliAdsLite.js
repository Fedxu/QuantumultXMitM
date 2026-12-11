/***********************************************
> 应用名称：B站去广告脚本（UP主自用修改版）
> 基于：@ddgksf2013 V2.0.124
> 修改：恢复「我的」页面中的「创作中心」完整功能
***********************************************/

const version = 'V2.0.124-custom';

let body = $response.body;

if (body) {
  switch (true) {
    // 1. 番剧/影视相关推荐去广告
    case /pgc\/season\/app\/related\/recommend\?/.test($request.url):
      try {
        let obj = JSON.parse(body);
        if (obj.result?.cards?.length) {
          obj.result.cards = obj.result.cards.filter(item => item.type != 2);
        }
        body = JSON.stringify(obj);
      } catch (e) {
        console.log('bilibili recommend: ' + e);
      }
      break;

    // 2. 主题皮肤去推广
    case /^https?:\/\/app\.bilibili\.com\/x\/resource\/show\/skin\?/.test($request.url):
      try {
        let obj = JSON.parse(body);
        delete obj.data?.common_equip;
        body = JSON.stringify(obj);
      } catch (e) {
        console.log('bilibili skin: ' + e);
      }
      break;

    // 3. 首页推荐流去广告
    case /^https:\/\/app\.bilibili\.com\/x\/v2\/feed\/index\?/.test($request.url):
      try {
        let obj = JSON.parse(body);
        let items = [];
        for (let item of obj.data.items) {
          if (item.hasOwnProperty('banner_item')) {
            continue;
          } else if (
            !item.hasOwnProperty('ad_info') &&
            item.card_goto?.indexOf('ad') === -1 &&
            ['small_cover_v2', 'large_cover_v1', 'large_cover_single_v9'].includes(item.card_type)
          ) {
            items.push(item);
          }
        }
        obj.data.items = items;
        body = JSON.stringify(obj);
      } catch (e) {
        console.log('bilibili index: ' + e);
      }
      break;

    // 4. 竖屏 Story 视频流去广告
    case /^https?:\/\/app\.bilibili\.com\/x\/v2\/feed\/index\/story\?/.test($request.url):
      try {
        let obj = JSON.parse(body);
        let items = [];
        for (let item of obj.data.items) {
          if (!item.hasOwnProperty('ad_info') && item.card_goto.indexOf('ad') === -1) {
            items.push(item);
          }
        }
        obj.data.items = items;
        body = JSON.stringify(obj);
      } catch (e) {
        console.log('bilibili Story: ' + e);
      }
      break;

    // 5. 关闭青少年模式弹窗
    case /^https?:\/\/app\.bilibili\.com\/x\/v\d\/account\/teenagers\/status\?/.test($request.url):
      try {
        let obj = JSON.parse(body);
        obj.data.teenagers_status = 0;
        body = JSON.stringify(obj);
      } catch (e) {
        console.log('bilibili teenagers: ' + e);
      }
      break;

    // 6. 首页顶部 Tab / 右上角 / 底部导航栏精简
    case /^https?:\/\/app\.bilibili\.com\/x\/resource\/show\/tab/.test($request.url):
      try {
        const bottomKeepIds = new Set([177, 178, 179, 181, 102, 104, 106, 486, 488, 489]);
        let obj = JSON.parse(body);
        if (obj.data?.tab) {
          var dataTab = [];
          dataTab.push(
            { id: 39, name: '直播', uri: 'bilibili://live/home', tab_id: '直播tab', pos: 1 },
            { id: 40, name: '推荐', uri: 'bilibili://pegasus/promo', tab_id: '推荐tab', pos: 2, default_selected: 1 }
          );
          if (JSON.stringify(obj.data.tab).indexOf('pgc/home') === -1) {
            dataTab.push({ id: 774, name: '番剧', uri: 'bilibili://following/home_activity_tab/6544', tab_id: 'bangumi', pos: 3 });
          } else {
            dataTab.push({ id: 545, name: '番剧', uri: 'bilibili://pgc/home', tab_id: 'bangumi', pos: 3 });
          }
          dataTab.push(
            { id: 41, name: '热门', uri: 'bilibili://pegasus/hottopic', tab_id: 'hottopic', pos: 4 },
            { id: 151, name: '影视', uri: 'bilibili://pgc/cinema-tab', tab_id: 'film', pos: 5 }
          );
          obj.data.tab = dataTab;
        }
        if (obj.data.top) {
          obj.data.top = [
            {
              id: 481,
              icon: 'http://i0.hdslb.com/bfs/archive/d43047538e72c9ed8fd8e4e34415fbe3a4f632cb.png',
              name: '消息',
              uri: 'bilibili://link/im_home',
              tab_id: '消息Top',
              pos: 1
            }
          ];
        }
        if (obj.data.bottom) {
          obj.data.bottom = obj.data.bottom.filter(item => bottomKeepIds.has(item.id));
        }
        body = JSON.stringify(obj);
      } catch (e) {
        console.log('bilibili tabprocess: ' + e);
      }
      break;

    // 7. 「我的」页面（已完整保留「创作中心」）
    case /^https?:\/\/app\.bilibili\.com\/x\/v2\/account\/mine/.test($request.url):
      try {
        let obj = JSON.parse(body);
        const keepIds = new Set([
          396, 397, 398, 399, 407, 410, 402, 404, 425, 426, 427, 428, 430,
          432, 433, 434, 494, 495, 496, 497, 500, 501, 2830, 3072, 3084
        ]);
        obj.data.sections_v2.forEach((section, idx) => {
          // 完整保留「创作中心」模块，不过滤其中的图标、标题和投稿按钮
          if (section.title === '创作中心' || section.title === '創作中心') {
            return;
          }
          obj.data.sections_v2[idx].items = section.items.filter(item => keepIds.has(item.id));
          obj.data.sections_v2[idx].button = {};
          delete obj.data.sections_v2[idx].be_up_title;
          delete obj.data.sections_v2[idx].tip_icon;
          delete obj.data.sections_v2[idx].tip_title;
        });
        delete obj.data.vip_section_v2;
        delete obj.data.vip_section;
        if (obj.data.hasOwnProperty('live_tip')) obj.data.live_tip = {};
        if (obj.data.hasOwnProperty('answer')) obj.data.answer = {};
        if (!obj.data.vip.status) {
          obj.data.vip_type = 2;
          obj.data.vip.type = 2;
          obj.data.vip.status = 1;
          obj.data.vip.vip_pay_type = 1;
          obj.data.vip.due_date = 4669824160000;
        }
        body = JSON.stringify(obj);
      } catch (e) {
        console.log('bilibili mypage: ' + e);
      }
      break;

    // 8. 直播间去活动横幅与带货橱窗
    case /^https?:\/\/api\.live\.bilibili\.com\/xlive\/app-room\/v1\/index\/getInfoByRoom/.test($request.url):
      try {
        let obj = JSON.parse(body);
        obj.data.activity_banner_info = null;
        if (obj.data?.shopping_info) {
          obj.data.shopping_info = { is_show: 0 };
        }
        if (obj.data?.new_tab_info?.outer_list?.length) {
          obj.data.new_tab_info.outer_list = obj.data.new_tab_info.outer_list.filter(item => item.biz_id != 33);
        }
        body = JSON.stringify(obj);
      } catch (e) {
        console.log('bilibili live broadcast: ' + e);
      }
      break;

    // 9. 顶部右上角活动图标去除
    case /^https?:\/\/app\.bilibili\.com\/x\/resource\/top\/activity/.test($request.url):
      try {
        let obj = JSON.parse(body);
        if (obj.data) {
          obj.data.hash = 'ddgksf2013';
          obj.data.online.icon = '';
        }
        body = JSON.stringify(obj);
      } catch (e) {
        console.log('bilibili right corner: ' + e);
      }
      break;

    // 10. 电商带货信息清空
    case /ecommerce-user\/get_shopping_info\?/.test($request.url):
      try {
        let obj = JSON.parse(body);
        if (obj.data) {
          obj.data = {
            shopping_card_detail: {},
            bubbles_detail: {},
            recommend_card_detail: {},
            selected_goods: {},
            h5jump_popup: []
          };
        }
        body = JSON.stringify(obj);
      } catch (e) {
        console.log('bilibili shopping info: ' + e);
      }
      break;

    // 11. 搜索页广场（去除热搜，仅保留搜索历史）
    case /^https?:\/\/app\.bilibili\.com\/x\/v2\/search\/square/.test($request.url):
      try {
        let obj = JSON.parse(body);
        obj.data = {
          type: 'history',
          title: '搜索历史',
          search_hotword_revision: 2
        };
        body = JSON.stringify(obj);
      } catch (e) {
        console.log('bilibili hot search: ' + e);
      }
      break;

    // 12. 账号信息（本地 VIP 标识）
    case /https?:\/\/app\.bilibili\.com\/x\/v2\/account\/myinfo\?/.test($request.url):
      try {
        let obj = JSON.parse(body);
        if (!obj.data.vip.status) {
          obj.data.vip.type = 2;
          obj.data.vip.status = 1;
          obj.data.vip.vip_pay_type = 1;
          obj.data.vip.due_date = 4669824160000;
        }
        body = JSON.stringify(obj);
      } catch (e) {
        console.log('bilibili 1080p: ' + e);
      }
      break;

    // 13. 番剧/影视 Tab 页面精简
    case /pgc\/page\/(bangumi|cinema\/tab\?)/.test($request.url):
      try {
        let obj = JSON.parse(body);
        obj.result.modules.forEach(mod => {
          if (mod.style.startsWith('banner')) {
            mod.items = mod.items.filter(item => item.link.indexOf('play') !== -1);
          }
          if (mod.style.startsWith('function')) {
            mod.items = mod.items.filter(item => item.blink.indexOf('bilibili.com') === -1);
            if ([1283, 241, 1441, 1284].includes(mod.module_id)) {
              mod.items = [];
            }
          }
          if (mod.style.startsWith('tip')) {
            mod.items = [];
          }
        });
        body = JSON.stringify(obj);
      } catch (e) {
        console.log('bilibili fanju: ' + e);
      }
      break;

    // 14. 开屏广告跳过
    case /^https:\/\/app\.bilibili\.com\/x\/v2\/splash\/list/.test($request.url):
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

    // 15. 直播首页信息流去横幅广告
    case /^https:\/\/api\.live\.bilibili\.com\/xlive\/app-interface\/v2\/index\/feed/.test($request.url):
      try {
        let obj = JSON.parse(body);
        if (obj.data && obj.data.card_list) {
          obj.data.card_list = obj.data.card_list.filter(item => item.card_type !== 'banner_v1');
        }
        body = JSON.stringify(obj);
      } catch (e) {
        console.log('bilibili xlive: ' + e);
      }
      break;

    default:
      $done({});
  }
  $done({ body });
} else {
  $done({});
}
