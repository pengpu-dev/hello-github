// 共享状态库：浏览器和 Node 服务器共用。
// 定义默认菜谱、状态结构，以及「操作(op) -> 状态」的纯函数 applyOp。
(function(root){
  "use strict";

  const DEFAULT_DISHES = [
    { name:"西红柿炒鸡蛋", emoji:"🍅", cat:"素菜", ing:["西红柿","鸡蛋","葱花","盐","糖"], steps:["鸡蛋打散炒熟盛出","炒西红柿出汁","倒入鸡蛋翻炒调味"] },
    { name:"红烧排骨", emoji:"🍖", cat:"荤菜", ing:["排骨","冰糖","姜","八角","生抽","老抽"], steps:["排骨焯水","炒糖色下排骨","加调料和热水炖40分钟收汁"] },
    { name:"可乐鸡翅", emoji:"🍗", cat:"荤菜", ing:["鸡翅","可乐","姜","生抽","料酒"], steps:["鸡翅两面煎金黄","倒入可乐和调料","中火收汁"] },
    { name:"青椒肉丝", emoji:"🫑", cat:"荤菜", ing:["青椒","里脊肉","蒜","生抽","淀粉"], steps:["肉丝腌制","炒肉丝盛出","炒青椒后回锅调味"] },
    { name:"麻婆豆腐", emoji:"🌶️", cat:"荤菜", ing:["豆腐","肉末","豆瓣酱","花椒","蒜末","淀粉"], steps:["豆腐焯水","炒肉末和豆瓣酱","下豆腐炖煮勾芡"] },
    { name:"宫保鸡丁", emoji:"🥜", cat:"荤菜", ing:["鸡胸肉","花生米","黄瓜","干辣椒","生抽","醋","糖"], steps:["鸡丁腌制","炒花生备用","爆香辣椒炒鸡丁","加料汁和配菜翻炒"] },
    { name:"清蒸鲈鱼", emoji:"🐟", cat:"荤菜", ing:["鲈鱼","姜","葱","蒸鱼豉油","料酒"], steps:["鱼抹料酒腌10分钟","水开上锅蒸8分钟","铺葱姜淋热油和豉油"] },
    { name:"红烧肉", emoji:"🥓", cat:"荤菜", ing:["五花肉","冰糖","姜","八角","生抽","老抽","料酒"], steps:["五花肉切块焯水","炒糖色","加调料炖1小时收汁"] },
    { name:"糖醋里脊", emoji:"🍢", cat:"荤菜", ing:["里脊肉","鸡蛋","面粉","番茄酱","糖","醋"], steps:["里脊切条腌制","裹糊油炸","调糖醋汁翻炒裹匀"] },
    { name:"油焖大虾", emoji:"🦐", cat:"荤菜", ing:["大虾","姜","蒜","番茄酱","生抽","糖"], steps:["大虾去虾线","煎至变红","加调料焖3分钟"] },
    { name:"蒜蓉西兰花", emoji:"🥦", cat:"素菜", ing:["西兰花","蒜","盐","蚝油"], steps:["西兰花焯水","爆香蒜末","下西兰花翻炒调味"] },
    { name:"酸辣土豆丝", emoji:"🥔", cat:"素菜", ing:["土豆","干辣椒","醋","花椒","蒜"], steps:["土豆切丝泡水","爆香辣椒蒜","大火翻炒加醋调味"] },
    { name:"手撕包菜", emoji:"🥬", cat:"素菜", ing:["包菜","干辣椒","蒜","生抽","醋"], steps:["包菜手撕","爆香蒜辣椒","大火快炒调味"] },
    { name:"地三鲜", emoji:"🍆", cat:"素菜", ing:["茄子","土豆","青椒","蒜","生抽","糖"], steps:["茄子土豆炸熟","炒青椒","回锅调味勾芡"] },
    { name:"凉拌黄瓜", emoji:"🥒", cat:"凉菜", ing:["黄瓜","蒜","醋","生抽","香油","辣椒油"], steps:["黄瓜拍碎","调汁拌匀"] },
    { name:"拍蒜茄子", emoji:"🍆", cat:"凉菜", ing:["茄子","蒜","生抽","醋","香油"], steps:["茄子蒸熟撕条","调汁淋上"] },
    { name:"番茄蛋花汤", emoji:"🥣", cat:"汤羹", ing:["西红柿","鸡蛋","葱花","盐","香油"], steps:["西红柿炒软加水煮开","淋入蛋液","调味撒葱花"] },
    { name:"紫菜蛋花汤", emoji:"🍲", cat:"汤羹", ing:["紫菜","鸡蛋","虾皮","盐","香油"], steps:["水开下紫菜虾皮","淋蛋液","调味"] },
    { name:"冬瓜排骨汤", emoji:"🍵", cat:"汤羹", ing:["冬瓜","排骨","姜","盐","枸杞"], steps:["排骨焯水","加姜炖1小时","下冬瓜再炖20分钟"] },
    { name:"蛋炒饭", emoji:"🍚", cat:"主食", ing:["米饭","鸡蛋","火腿","葱花","盐"], steps:["鸡蛋炒散","下米饭炒散","加火腿调味撒葱花"] },
    { name:"番茄意面", emoji:"🍝", cat:"主食", ing:["意面","番茄","洋葱","肉末","番茄酱"], steps:["意面煮熟","炒肉末洋葱番茄","加番茄酱和意面拌匀"] },
    { name:"饺子", emoji:"🥟", cat:"主食", ing:["饺子皮","猪肉馅","白菜","姜","生抽"], steps:["拌馅","包饺子","水开煮至浮起"] },
    { name:"鸡蛋灌饼", emoji:"🫓", cat:"主食", ing:["面粉","鸡蛋","生菜","甜面酱"], steps:["和面醒发","烙饼灌蛋","刷酱夹菜"] },
    { name:"双皮奶", emoji:"🍮", cat:"甜品", ing:["牛奶","鸡蛋清","糖"], steps:["牛奶加热结皮","蛋清加糖打散","混合蒸15分钟"] }
  ];

  function todayStr(d){ return (d || new Date()).toDateString(); }
  function genId(){ return Date.now().toString(36) + Math.random().toString(36).slice(2,7); }

  function defaultState(){
    return {
      names: { a:"宝贝A", b:"宝贝B" },
      dishes: DEFAULT_DISHES.map(d => ({ name:d.name, emoji:d.emoji, cat:d.cat, ing:d.ing.slice(), steps:d.steps.slice() })),
      selections: {},
      shopping: {},
      records: []
    };
  }

  function normalize(s){
    const d = defaultState();
    if(!s) return d;
    if(s.names){ if(typeof s.names.a === "string") d.names.a = s.names.a; if(typeof s.names.b === "string") d.names.b = s.names.b; }
    if(Array.isArray(s.dishes) && s.dishes.length) d.dishes = s.dishes;
    if(s.selections && typeof s.selections === "object") d.selections = s.selections;
    if(s.shopping && typeof s.shopping === "object") d.shopping = s.shopping;
    if(Array.isArray(s.records)) d.records = s.records.map(r => r && r.id ? r : Object.assign({ id: genId() }, r));
    return d;
  }

  // 应用一个操作到状态上（原地修改）。这是唯一的写入口，服务器和本地共用。
  function applyOp(state, op){
    if(!state || !op || !op.type) return state;
    const today = todayStr();
    switch(op.type){

      case "selectionSet":
        if(!state.selections[today]) state.selections[today] = { a:[], b:[] };
        state.selections[today][op.who] = Array.isArray(op.dishes) ? op.dishes : [];
        break;

      case "selectionClear":
        state.selections[today] = { a:[], b:[] };
        break;

      case "dishAdd":
        if(op.dish && op.dish.name){
          const i = state.dishes.findIndex(d => d.name === op.dish.name);
          if(i >= 0) state.dishes[i] = op.dish; else state.dishes.push(op.dish);
        }
        break;

      case "dishUpdate":
        if(op.dish && op.dish.name){
          const i = state.dishes.findIndex(d => d.name === op.oldName);
          if(i >= 0) state.dishes[i] = op.dish; else state.dishes.push(op.dish);
        }
        break;

      case "dishDelete":
        state.dishes = state.dishes.filter(d => d.name !== op.name);
        break;

      case "namesSet":
        if(typeof op.a === "string" && op.a.trim()) state.names.a = op.a.trim();
        if(typeof op.b === "string" && op.b.trim()) state.names.b = op.b.trim();
        break;

      case "shopToggle":
        if(!state.shopping[today]) state.shopping[today] = { extra:[], done:{} };
        if(op.checked) state.shopping[today].done[op.item] = true;
        else delete state.shopping[today].done[op.item];
        break;

      case "shopAdd":
        if(!state.shopping[today]) state.shopping[today] = { extra:[], done:{} };
        if(op.item && !state.shopping[today].extra.includes(op.item)) state.shopping[today].extra.push(op.item);
        break;

      case "shopRemove":
        if(!state.shopping[today]) state.shopping[today] = { extra:[], done:{} };
        state.shopping[today].extra = state.shopping[today].extra.filter(x => x !== op.item);
        delete state.shopping[today].done[op.item];
        break;

      case "recordAdd":
        if(op.record){
          const r = Object.assign({}, op.record);
          if(!r.id) r.id = genId();
          state.records.push(r);
        }
        break;

      case "recordDelete":
        state.records = state.records.filter(r => r.id !== op.id);
        break;

      case "resetAll": {
        const d = defaultState();
        state.names = d.names; state.dishes = d.dishes;
        state.selections = d.selections; state.shopping = d.shopping; state.records = d.records;
        break;
      }
    }
    return state;
  }

  const API = { DEFAULT_DISHES, defaultState, normalize, applyOp, genId, todayStr };
  if(typeof module !== "undefined" && module.exports) module.exports = API;
  else root.StateLib = API;
})(typeof self !== "undefined" ? self : this);
