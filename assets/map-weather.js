"use strict";

const mapRegions = {
  "": [35.68,139.69,["Tokyo","東京"],["Japan by rail","鉄道で巡る日本"],
    ["The Shinkansen turns a window seat into a scrolling anime background.","新幹線の窓側席は、流れるアニメの背景のよう。"]],
  Hokkaido: [43.06,141.35,["Sapporo","札幌"],["Snow sculptors","雪の彫刻家"],
    ["Sapporo’s snow festival began with students building snow sculptures. Their snow day got a little out of hand.","さっぽろ雪まつりは学生たちの雪像作りから始まりました。雪遊びが大きな祭りに。"],"https://www.japan.travel/en/spot/473/"],
  Tohoku: [40.82,140.74,["Aomori","青森"],["Lantern parade","ねぶたの灯り"],
    ["Aomori’s Nebuta floats glow from within. Imagine a night parade where the lanterns are the main characters.","青森のねぶたは内側から光る山車。夜のパレードの主役は灯りです。"],"https://www.japan.travel/en/destinations/tohoku/aomori/"],
  Kanto: [35.68,139.69,["Tokyo","東京"],["City crossing","街の交差点"],
    ["At Shibuya’s scramble crossing, pedestrians cross diagonally too. Even walking can feel choreographed.","渋谷のスクランブル交差点では斜めにも渡れます。歩くだけで振り付けのよう。"],"https://www.gotokyo.org/en/spot/78/index.html"],
  Chubu: [36.65,138.18,["Nagano","長野"],["Monkey spa day","サルの温泉日和"],
    ["Nagano’s snow monkeys soak in hot springs. They got the winter self-care routine right.","長野のニホンザルは温泉に入ります。冬の過ごし方をよく知っています。"],"https://www.japan.travel/en/spot/1344/"],
  Kansai: [35.01,135.77,["Kyoto","京都"],["A thousand gates","千本鳥居"],
    ["Fushimi Inari’s orange torii gates stretch up the hillside. The scenery gets a sequel at every turn.","伏見稲荷の朱色の鳥居は山の上まで続きます。曲がるたびに次の場面へ。"],"https://www.japan.travel/en/guide/winter-guide/"],
  Chugoku: [34.39,132.46,["Hiroshima","広島"],["The floating gate","海に浮かぶ鳥居"],
    ["At high tide, Miyajima’s great torii looks like it’s floating. The tide handles the special effects.","満潮になると宮島の大鳥居は海に浮かぶように見えます。演出担当は潮の満ち引き。"],"https://www.miyajima.or.jp/english/"],
  Shikoku: [34.34,134.05,["Takamatsu","高松"],["Island side quest","四国の寄り道"],
    ["The Shikoku pilgrimage links 88 temples. A weekend visit is just the opening episode.","四国遍路は88の寺院を結びます。週末の旅はまだ第1話。"],"https://www.japan.travel/en/guide/hiking/"],
  "Kyushu & Okinawa": [32.79,130.74,["Kumamoto","熊本"],["Volcano country","火山のふもと"],
    ["Mount Aso in Kumamoto is an active volcano. That’s quite a backdrop for the opening credits.","熊本の阿蘇山は活火山。オープニングにぴったりの背景です。"],"https://www.japan.travel/en/guide/hiking/"]
};

const weatherCopy = {
  current:["Current weather","現在の天気"], loading:["Loading forecast…","予報を取得中…"],
  unavailable:["Forecast temporarily unavailable","予報を取得できません"],
  updated:["Model time","モデル時刻"], source:["Weather data by Open-Meteo","気象データ：Open-Meteo"],
  reference:["Prefecture reference point","都道府県の代表地点"],
  more:["Read more","詳しく見る"], clear:["Clear","晴れ"], cloud:["Cloudy","曇り"],
  rain:["Rain","雨"], snow:["Snow","雪"], mist:["Fog","霧"], storm:["Thunderstorms","雷雨"]
};
const weatherIcons = {clear:"☀",cloud:"☁",rain:"☂",snow:"❄",mist:"≋",storm:"ϟ"};
const weatherCache = new Map();
const weatherRefresh = 10*60*1000;
let selectedWeather = "";
let renderedWeather;

function weatherCondition(code) {
  if (code >= 95) return "storm";
  if (code === 85 || code === 86 || (code >= 71 && code <= 77)) return "snow";
  if (code >= 51) return "rain";
  if (code >= 45) return "mist";
  return code <= 1 ? "clear" : "cloud";
}

function mapWeatherLocation(region,pref) {
  if (pref?.id === "47") return {lat:26.21,lon:127.68,name:["Naha, Okinawa","那覇・沖縄"]};
  if (pref) {
    const [x,y] = mapPosition(pref.x,pref.y,pref.inset);
    return {lat:46.2-(y-35)/29,lon:128+(x-125)/34,name:[pref.name,pref.ja],reference:true};
  }
  const [lat,lon,name] = mapRegions[region];
  return {lat,lon,name};
}

function renderMapWeather(location,region,language) {
  const col = language === "ja" ? 1 : 0;
  const copy = key => weatherCopy[key][col];
  const panel = $("#map-weather");
  const ambiance = $("#atlas-weather");
  const story = $("#map-region-feature");
  const theme = mapRegions[region];
  const index = Object.keys(mapRegions).indexOf(region);
  if (story.dataset.theme !== region || story.lang !== language) {
    story.dataset.theme = region;
    story.lang = language;
    const art = el("div","","map-region-art");
    art.style.backgroundPosition = (index%3)*50+"% "+Math.floor(index/3)*50+"%";
    art.setAttribute("aria-hidden","true");
    const prose = el("div");
    prose.append(el("h3",theme[3][col]),el("p",theme[4][col]));
    if (theme[5]) {
      const link = el("a",copy("more"));
      link.href = theme[5];
      prose.append(link);
    }
    story.replaceChildren(art,prose);
  }
  const key = location.lat.toFixed(2)+","+location.lon.toFixed(2);
  selectedWeather = key+":"+language+":"+location.name[col];
  const selection = selectedWeather;
  function display(record) {
    if (selectedWeather !== selection) return;
    if (renderedWeather?.selection === selection && renderedWeather.record === record) return;
    renderedWeather = {selection,record};
    const {current,daily} = record?.data || {};
    const condition = current ? weatherCondition(current.weather_code) : "";
    const weather = condition ? (condition === "clear" && current.is_day === 0 ? "night" : condition) : "";
    updateMapAmbiance(ambiance,weather);
    panel.replaceChildren(el("p",copy("current"),"eyebrow"),el("h3",location.name[col]));
    if (location.reference) panel.append(el("p",copy("reference"),"map-weather-note"));
    if (!current) {
      panel.append(el("p",copy(record?.failed ? "unavailable" : "loading"),"map-weather-note"));
      return;
    }
    const now = el("div","","map-weather-now");
    const symbol = el("span",weather === "night" ? "☾" : weatherIcons[condition],"map-weather-symbol");
    symbol.setAttribute("aria-hidden","true");
    now.append(symbol,el("strong",Math.round(current.temperature_2m)+"°C"),el("span",copy(condition)));
    panel.append(now);
    const forecast = el("ul","","map-weather-days");
    const weekday = new Intl.DateTimeFormat(language,{weekday:"short",timeZone:"Asia/Tokyo"});
    daily.time.forEach((day,i) => {
      const item = el("li");
      const type = weatherCondition(daily.weather_code[i]);
      item.append(el("span",weekday.format(new Date(day+"T12:00:00+09:00"))),el("span",weatherIcons[type]+" "+copy(type)),
        el("strong",Math.round(daily.temperature_2m_max[i])+"° / "+Math.round(daily.temperature_2m_min[i])+"°"));
      forecast.append(item);
    });
    panel.append(forecast);
    const note = el("p",copy("updated")+" "+current.time.replace("T"," ")+" JST · ","map-weather-note");
    const attribution = el("a",copy("source"));
    attribution.href = "https://open-meteo.com/";
    note.append(attribution);
    panel.append(note);
  }
  const record = weatherCache.get(key);
  display(record);
  if (!record || (!record.request && Date.now()-record.time >= (record.failed ? 60000 : weatherRefresh))) {
    const request = fetchMapWeather(location).then(data => {
      const next = {time:Date.now(),data:data || record?.data,failed:!data};
      weatherCache.set(key,next);
      return next;
    });
    weatherCache.set(key,{...record,request});
  }
  weatherCache.get(key)?.request?.then(display);
}

async function fetchMapWeather({lat,lon}) {
  const query = new URLSearchParams({
    latitude:lat.toFixed(2),longitude:lon.toFixed(2),timezone:"Asia/Tokyo",forecast_days:"3",
    current:"temperature_2m,weather_code,is_day",daily:"weather_code,temperature_2m_max,temperature_2m_min"
  });
  try {
    const response = await fetch("https://api.open-meteo.com/v1/forecast?"+query,{signal:AbortSignal.timeout(9000)});
    if (!response.ok) return null;
    const data = await response.json();
    if (Number.isFinite(data.current?.temperature_2m) && typeof data.current.time === "string" && data.daily?.time?.length) return data;
  } catch {}
  return null;
}

function updateMapAmbiance(layer,weather) {
  if (layer.dataset.weather === weather) return;
  layer.dataset.weather = weather;
  layer.replaceChildren();
  if (!["rain","snow","storm"].includes(weather)) return;
  for (let index=0;index<24;index++) {
    const particle = el("i");
    particle.style.setProperty("--weather-x",(index*37+7)%100+"%");
    particle.style.setProperty("--weather-delay",-index*.38+"s");
    particle.style.setProperty("--weather-duration",(weather === "snow" ? 6+index%5 : .8+index%4*.12)+"s");
    layer.append(particle);
  }
}
