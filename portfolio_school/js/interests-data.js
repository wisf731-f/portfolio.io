// ABOUT / interests data — edit titles, descriptions, labels and colors here.
window.PORTFOLIO_INTERESTS = [
['coffee','コーヒーのハンドドリップ','豆や抽出の違いを試しながら、ゆっくり淹れる時間が好きです。','COFFEE','#f0b867'],
['guitar','ギター演奏','学生時代から続けている、いちばん長い趣味のひとつです。','MUSIC','#f298a9'],
['music','楽曲制作','Cubaseを使って、宅録していると時間を忘れます。','RECORDING','#b6a7ee'],
['video','動画編集','自身のバンドの宣材を作っています。','VIDEO','#93bbf5'],
['goods','グッズ制作','デザインを形にして、手に取れるものにする面白さがあります。','GOODS','#a9d9b1'],
['baking','お菓子づくり','レシピを見ながら工夫して作る時間が気分転換になります。','BAKING','#f7bbbc'],
['reading','読書','幸田文『台所のおと』は何度も読み返す大切な一冊です。','BOOKS','#b9d6ac'],
['movies','映画鑑賞','『フォレスト・ガンプ』の空気感や人生の描き方が好きです。','MOVIES','#d0afe2']
].map(([id,title,description,category,accent])=>({id,title,description,category,accent,
  images:{classic:`assets/interests/${id}-classic.webp`,pop:`assets/interests/${id}-pop.webp`}}));
