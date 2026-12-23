'use strict';
// Original regional encounters remain original writing, not claimed as translations of official scenes.
// One-line summaries get the regional atmosphere sentence; complete paragraphs are shown as written.
(()=>{
 const places={chernobog:'廢墟裡的舊設施仍斷斷續續運轉，遠處的警示燈照出積雪與鐵鏽。',lungmen:'外環街坊漸漸收攤，雨水沿著招牌滴落，巷口仍有人注意往來行人。',siesta:'風把細灰吹過街道，海潮聲混著山體的低鳴，臨時棚架在熱浪中輕晃。',sargon:'沙塵掩去來路的腳印，商道上的人把遮陽布拉緊，珍惜每一次短暫停留。',kazimierz:'廣播仍在播報賽事，通道外人潮喧鬧，維修區卻暫時沒有人催促小隊。',kjerag:'雪線在山腰折轉，風聲遮住遠處鐘響，路旁只剩幾道尚未被雪蓋住的痕跡。',siracusa:'街角的窗簾稍稍掀起，又很快放下。小隊放慢腳步，沒有驚動巷內等候的人。',columbia:'機組的低頻聲從牆後傳來，現場指示燈忽明忽暗，過期的工單還貼在門旁。',victoria:'煙塵尚未散盡，後方道路暫時安靜下來。隊員在轉角停步，輪流注意遠處的動靜。',iberia:'潮水在石階下反覆漲落，鹹濕的風穿過空屋，海霧讓遠處的路標變得模糊。',sami:'林間聲音時近時遠，儀器讀數未必能解釋眼前的一切。向導示意隊員先停下來看清楚。',kazdel:'殘磚與灰燼鋪滿路面，無人能確定這裡曾是哪段故事的起點，或是哪段故事的終點。',yan:'山路轉過一段舊牆，燭灰與墨跡留在石縫裡。隊員沿著尚能辨認的足跡慢慢靠近。'};
 for(const [region,list]of Object.entries(FrontierAdventure.regionalCatalog))for(const d of list){if(!/[。！？]$/.test(d.body))d.body=places[region]+d.body+'。';}
 const style=document.createElement('style');style.textContent='.ui-route-node.route-type-recreation{border-color:#78909a;background:#192a31}.ui-route-node.route-type-recreation.reachable{border-color:#d9ed7d;background:#2c3b36}.ui-route-node.route-type-recreation img{filter:none}';document.head.append(style);
})();
