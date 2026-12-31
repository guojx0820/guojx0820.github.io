(()=>{
'use strict';
const root=document.getElementById('vision-tutorials');
if(!root||root.shadowRoot||!root.attachShadow)return;
const mobile=document.createElement('style');
mobile.textContent='@media(max-width:760px){body.reading-vision #waifu{visibility:hidden!important;pointer-events:none!important}}';
document.head.append(mobile);
if('IntersectionObserver' in window)new IntersectionObserver(entries=>document.body.classList.toggle('reading-vision',entries[0].isIntersecting)).observe(root);
const courses=[[["从样件到工位","先定义合格与不合格的边界","准备一件已知良品、一件明显划伤件和一件容易与反光混淆的边界样件。记录工件编号、拍摄方向和人工判定。","先用一个工位跑通采集、判断、记录，再扩展到多台相机。","同一位置重复拍摄时结果不一致，先核对照明与摆放，再考虑重新训练。"],["训练与验证","让模型学会区分划伤和反光","在训练环节检查划伤标注，保留一批无缺陷图片。按工件分组划分数据，同一零件的不同视角留在同一组。","用未参加训练的工件验证。分别统计漏掉的缺陷件和被判为不合格的良品。","验证表现好、换批次就变差时，检查重复样本以及批次间光照、材质的差异。"],["接入 8 台相机","为每个视角建立对应关系","逐台连接相机，将设备标识、工位号和观察面写入对照表。依次放入带方向标记的测试件，核对画面朝向和覆盖区域。","平台支持最多连接 8 台相机。用单路作基线，再逐路加入，记录丢帧和时延。","连接数不代表并发速度。画面串位时，重新核对设备标识，避免仅依赖枚举顺序。"],["实时推理","核对检测框与工件位置","使用训练好的模型在同一工位依次采集良品、划伤件和边界样件。逐张核对缺陷位置与判定，再对照人工记录。","重复测试并记录从触发到结果返回的耗时。重点查看最慢的样本是否超出节拍。","框的位置整体偏移时，核对输入尺寸、裁剪区域以及坐标映射。反光误判时保留原图。"],["PLC 联调","把一次触发对应到一次判定","先在隔离的测试环境同现场工程师确认通信协议、点位表与应答方式。按触发、采集、判定、应答顺序核对双方日志。","分别测试良品和缺陷件，确认每次触发对应当前工件。图中信号为示意。","遇到超时或断线，停止联调并核查记录。现场联锁、复位和异常处理需要独立验证。"],["多工位复核","在真实节拍下复查每个视角","按工件编号汇总各路原图、检测结果和 PLC 记录。逐级增加测试负载，覆盖连续来料和换批的情况。","复核各工位误判、漏检和最长时延，保存已验证的配置与样本清单。","出现异常时先退回单路复现，分开检查采集、推理和通信三个环节。"]],[["安装与准备","先确认运行组件和模型库","在 Windows 版的「组件库」中导入配套运行组件，再在「RF-DETR 模型库」中导入模型库。使用匹配版本的组件压缩包。","确认两项均显示已安装，并检查可用磁盘空间。准备用 GPU 训练时核对显卡驱动。","组件无法导入时，先检查压缩包是否完整、版本是否匹配。不要将模型库和运行组件互换。"],["配对图片与标注","先把少量样本整理正确","在同一数据根目录下准备 OK 和 NG 文件夹。良品放 OK，缺陷图片放 NG。例如 part_01.jpg 和 part_01.txt 使用相同文件名主干。","核对 classes.txt 中的类别顺序。检测使用框标注，分割检查归一化多边形。","提示缺少标注时，检查隐藏的双扩展名、同名文件和目录层级。"],["新建训练","用一个小任务验证流程","打开「新建训练」，填写项目名，选择包含 OK 和 NG 的根目录及模型组件。检测任务可以先用 Nano、1 轮、Batch 1 试跑。","显存有限时可选智能适配或极低显存。先确认任务能完成数据检查、训练和导出。","一轮只能验证流程。正式训练时重新设置轮次，并准备独立的验证数据。"],["监控训练","从任务详情判断运行状态","查看「任务详情」中的训练日志、显存峰值和验证记录。启动阶段先看当前处理步骤，等验证数据写入后再分析训练效果。","结合验证集上的错例判断是否需要继续训练。视频曲线仅示意变化趋势。","并发时显存紧张，可暂停其他任务并改用串行。不要根据一条学习率记录判断训练是否完成。"],["导出 ONNX","让模型匹配部署环境","先核对目标引擎期望的输入尺寸和批量大小。输入固定时优先验证静态导出；需要变化时检查动态轴与引擎支持范围。","保留 ONNX 文件及同名类别 YAML。用目标输入尺寸验证加载和推理。","模型能加载却输出异常时，检查通道顺序、归一化、类别顺序和后处理设置。"],["批量验证","用新图片检验导出结果","进入「批量推理」，选择导出的 ONNX 与测试图片目录。检查类别配置，执行后到任务目录下的 prediction 文件夹查看结果。","对照同一批独立样本的人工标注，逐项核对类别、位置及良品误判。","输出类别错位时先确认是否加载了正确的 YAML。保留异常图片，用于下一轮数据审查。"]]];
const shadow=root.attachShadow({mode:'open'});
shadow.innerHTML=`<style>*{box-sizing:border-box}section{--accent:#66f4d3;--tint:102,244,211;background:radial-gradient(ellipse at 90% 0,rgba(var(--tint),.12),transparent 42%),#09111e;color:#f2f7ff;font:15px/1.7 "Microsoft YaHei",sans-serif;padding:clamp(15px,3vw,32px);border-radius:20px;container-type:inline-size;text-align:left;box-shadow:0 15px 38px #04142126}section.dt{--accent:#c0a9ff;--tint:192,169,255}button,a,summary{font:inherit;color:inherit;cursor:pointer}button{border:0;background:none;padding:0;text-align:left}button:hover,a:hover,summary:hover{color:var(--accent)}button:focus-visible,a:focus-visible,summary:focus-visible{outline:2px solid var(--accent);outline-offset:2px}small,time{font:600 12px/1.6 Consolas,monospace;color:var(--accent);letter-spacing:1px}h2,h3,p{margin:0}h2{font-size:clamp(24px,4.6cqw,42px);line-height:1.3;text-wrap:balance;letter-spacing:-.04em;margin:9px 0}p,footer{color:#b3c2d6}.top,.bar,footer,.modes,.links{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}.top i{display:inline-block;width:9px;height:9px;border-radius:50%;background:var(--accent);box-shadow:0 0 15px var(--accent);margin-right:9px}.top span,footer,.links{font-size:12px}.products{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin:25px 0 20px}.products button{position:relative;border:1px solid #344156;border-radius:14px;background:#101c2c;overflow:hidden;isolation:isolate;padding:20px 16px;transition:.25s}.products button:before{content:'';position:absolute;inset:0;background:linear-gradient(95deg,#101c2c 12%,transparent),repeating-radial-gradient(circle at 94% 42%,transparent 0 10px,#64ebd550 11px 12px,transparent 13px 16px);z-index:-1;opacity:.52}.products button+button:before{background:linear-gradient(95deg,#101c2c 28%,transparent),radial-gradient(#ccaaff75 1.5px,transparent 2px) 0 0/14px 14px}.products button[aria-pressed=true]{border-color:var(--accent);box-shadow:inset 0 0 38px rgba(var(--tint),.12)}.products strong{display:block;font-size:clamp(17px,3cqw,25px);line-height:1.3;margin:6px 0;letter-spacing:-.04em}.products span{font-size:13px;color:#cad7e8}.products button+button small{color:#c0a9ff}.products button:first-child small{color:#66f4d3}.bar{margin:14px 0}.modes{gap:2px;background:#030914;padding:4px;border-radius:10px}.modes button,.links button{font-weight:600;border-radius:7px;padding:7px 12px;font-size:13px}.modes [aria-pressed=true]{background:var(--accent);color:#071320}.links{gap:6px;color:#b5c4d7}.links button{border:1px solid #36455a;padding:5px 9px}.stage{display:grid;grid-template-columns:minmax(0,1fr) 185px;gap:13px}video{width:100%;height:100%;max-height:68vh;position:absolute;inset:0;object-fit:contain;background:#030812;border-radius:12px}.screen{position:relative;aspect-ratio:16/9;align-self:center;background:#030812;border-radius:12px;max-height:68vh;min-width:0;width:100%}.short .screen{aspect-ratio:16/10;height:clamp(340px,60vh,580px)}.rail{display:grid;gap:5px;grid-template-rows:repeat(6,1fr)}.rail button{font-size:13px;padding:7px 9px;background:#121f30;border:1px solid transparent;border-radius:8px;white-space:nowrap}.rail time{letter-spacing:0;margin-right:8px;color:#8ea3bd}.rail [aria-current=true]{background:rgba(var(--tint),.1);border-color:rgba(var(--tint),.45);color:var(--accent)}.rail [aria-current=true] time{color:inherit}.caption{font-size:12px;margin:11px 0 24px;color:#93a9c4}.guide{padding:20px;background:#101d2d;border-radius:13px;border:1px solid #243448}.guide h3{font-size:21px;margin:4px 0 12px}.guide p{margin:10px 0;font-size:15px}.guide b{color:var(--accent);margin-right:10px}.guide .bar{margin:18px 0 0;font-size:13px}.guide button:last-child{color:var(--accent)}details{margin-top:20px;border-top:1px solid #2b3a52;padding-top:14px}summary{font-weight:600}article{margin:18px 0}article p{font-size:14px;margin:5px 0}footer{margin-top:18px}a{text-underline-offset:4px}
@container(max-width:680px){.stage{grid-template-columns:1fr}.rail{grid-template-columns:repeat(3,1fr);grid-template-rows:auto}.rail button{white-space:normal}.rail time{display:block}.products button{padding:14px 10px}.short .screen{height:55vh;aspect-ratio:auto}}
@container(max-width:465px){.products{grid-template-columns:1fr;gap:7px;margin:14px 0}.products small{float:right;font-size:10px}.products button{padding:10px}.products strong{font-size:16px;margin:0 0 4px}.products span{font-size:12px}.rail button{font-size:12px;padding:6px}.guide{padding:13px}.guide h3{font-size:18px}.guide p{font-size:14px}.top span{display:none}.modes button{padding:7px 8px}.links{width:100%;justify-content:space-between}}</style>
<section aria-label="软件互动教程">
<div class="top"><small><i></i>视觉工坊　/　VISION LAB</small><span>两套课程 · 每套六章</span></div>
<h2>从缺陷图到工位判定</h2>
<p>需要接入相机，还是只想交付模型？选择你的任务，跟着示例走一遍。</p>
<div class="products">
<button><small>01　现场检测</small><strong>VisionPlatform</strong><span>训练 · 实时推理 · 最多 8 台相机 · PLC 联调</span></button>
<button><small>02　零代码训练</small><strong>DeepTrainingPlatform</strong><span>整理样本 · 训练模型 · 导出和验证 ONNX</span></button>
</div>
<div class="bar"><div class="modes"><button>90 秒分章教程</button><button>30 秒概览</button></div>
<div class="links"><button id="speed">1× 倍速</button><button id="share">复制本章链接</button></div></div>
<div class="stage"><div class="screen"><video controls playsinline preload="metadata" muted></video></div><div class="rail"></div></div>
<div class="caption" id="status">无声流程动画 · 画面为教学示意，非软件录屏或性能实测。</div>
<div class="guide"><small></small><h3></h3><div id="steps"></div><div class="bar"><button id="prev">← 上一章</button><button id="next">下一章 →</button></div></div>
<details><summary>展开完整图文教程</summary><div id="all"></div></details>
<footer><span>功能以对应版本为准 · 下方 v0.1.0 为历史版本</span><a id="direct" target="_blank" rel="noopener">单独播放视频 ↗</a></footer>
</section>`;
const $=s=>shadow.querySelector(s),list=s=>[...shadow.querySelectorAll(s)],v=$('video'),names=['VisionPlatform','DeepTrainingPlatform'],ids=['vp','dt'];
let mediaURL=null,controller=null,waiting=false;let product=-1,short=false,current=-1,rate=1,loadId=0;
const seconds=()=>short?5:15;
const fmt=t=>String(Math.floor(t/60)).padStart(2,'0')+':'+String(t%60).padStart(2,'0');
const steps=row=>['操作','验收','排查'].map((label,j)=>'<p><b>'+label+'</b>'+row[j+2]+'</p>').join('');
const notice='无声流程动画 · 画面为教学示意，非软件录屏或性能实测。';
function highlight(i){
 if(current===i)return;
 current=i;
 let row=courses[product][i];
 list('.rail button').forEach((b,n)=>b.setAttribute('aria-current',String(i===n)));
 $('.guide small').textContent=names[product]+'  /  0'+(i+1);
 $('.guide h3').textContent=row[1];$('#steps').innerHTML=steps(row);
 $('#prev').textContent=i?'← 上一章':'↺ 从头开始';
 $('#next').textContent=i<5?'下一章 →':'切换另一套教程 →';
}
function jump(i,autoplay=true){
 let t=i*seconds(),id=++loadId;
 highlight(i);
 function seek(){
 if(id!==loadId)return;
 v.currentTime=t;v.playbackRate=rate;
 if(autoplay)v.play().catch(e=>{if(id===loadId&&e.name!=='AbortError')$('#status').textContent='请点击播放器继续，或展开下方完整图文教程。'});
 }
 if(!waiting&&v.readyState>=1)seek();else v.addEventListener('loadedmetadata',seek,{once:true});
}
function select(p,brief,i,autoplay){
 let changed=product!==p||short!==brief;
 product=p;short=brief;
 if(changed){
 v.pause();current=-1;
 $('section').className=(p?'dt ':'')+(short?'short':'');
 list('.products button').forEach((b,n)=>b.setAttribute('aria-pressed',String(n===p)));
 list('.modes button').forEach((b,n)=>b.setAttribute('aria-pressed',String(Boolean(n)===short)));
 $('.rail').innerHTML=courses[p].map((row,j)=>'<button><time>'+fmt(j*seconds())+'</time>'+row[0]+'</button>').join('');
 list('.rail button').forEach((b,n)=>b.onclick=()=>jump(n));
 $('#all').innerHTML=courses[p].map((row,j)=>'<article><small>0'+(j+1)+'　'+row[1]+'</small>'+steps(row)+'</article>').join('');
 const path='/vision-media/'+ids[p];if(brief)v.removeAttribute('poster');else v.poster=path+'.webp';
 v.setAttribute('aria-label',names[p]+(brief?' 30 秒概览':' 90 秒分章教程'));
 const src=path+(brief?'30':'90')+'.mp4';$('#direct').href=src;
 if(controller)controller.abort();
 if(mediaURL){URL.revokeObjectURL(mediaURL);mediaURL=null}
 waiting=true;v.removeAttribute('src');v.load();
 controller=new AbortController();const signal=controller.signal;
 fetch(src,{signal}).then(res=>{if(!res.ok)throw Error();return res.blob()}).then(blob=>{
 if(signal.aborted)return;mediaURL=URL.createObjectURL(blob);waiting=false;v.src=mediaURL;
 }).catch(()=>{if(!signal.aborted){waiting=false;v.src=src}});
 $('#status').textContent=notice;
 }
 jump(i,autoplay)
}
list('.products button').forEach((b,n)=>b.onclick=()=>select(n,short,0,true));
list('.modes button').forEach((b,n)=>b.onclick=()=>select(product,!!n,current,true));
v.ontimeupdate=()=>{if(!waiting&&v.readyState>=1&&!v.seeking)highlight(Math.min(5,Math.floor(v.currentTime/seconds())))};
v.onplaying=()=>$('#status').textContent=notice;
v.onerror=()=>$('#status').textContent='视频暂时无法加载。可直接阅读下方图文教程，或点击底部单独播放。';
$('#prev').onclick=()=>jump(Math.max(0,current-1));
$('#next').onclick=()=>current===5?select(1-product,short,0,true):jump(current+1);
$('#speed').onclick=()=>{rate=rate===1?1.5:rate===1.5?2:1;v.playbackRate=rate;$('#speed').textContent=rate+'× 倍速'};
$('#share').onclick=async()=>{const url=new URL(location.href);url.hash='lesson-'+ids[product]+'-'+(short?30:90)+'-'+(current+1);
try{await navigator.clipboard.writeText(url.href);$('#share').textContent='链接已复制';setTimeout(()=>$('#share').textContent='复制本章链接',1800)}catch{window.prompt('复制章节网址',url.href)}};
function openLink(){const m=location.hash.match(/^#lesson-(vp|dt)-(30|90)-([1-6])$/);if(m){select(Number(m[1]==='dt'),m[2]==='30',Number(m[3])-1,true);requestAnimationFrame(()=>root.scrollIntoView({block:'start'}))}else if(product<0)select(0,false,0,false)}
window.addEventListener('hashchange',openLink);openLink()
})();