exports.page = function page(lang) {
  const zh = lang === 'zh'
  const L = (cn, en) => zh ? cn : en
  const certificate = '/Resources/project-gemma4agent-kaggle-silver.png'
  const scenes = [
    [
      L('文件定位', 'File localization'),
      L('Rich 遇到含有 ~ 的网址时，高亮会提前结束。两次运行选了不同的文件，结果也截然不同。下面用关键词检索示意如何缩小范围。', 'Rich stopped highlighting a URL at the ~ character. Two runs picked different files. This reconstruction shows how search terms from the issue can narrow the search.'),
    ],
    [
      L('动态时间预算', 'Adaptive time budgets'),
      L('同样三道题，每轮只有 5 秒。第二轮先为后两题预留时间，再根据难题上次是否生成了补丁，决定这次能给它多久。', 'Three tasks, five seconds per round. In round two, the scheduler reserves time for the last two tasks and caps the first based on whether it produced a patch last time.'),
    ],
    [
      L('提交验证', 'Submission gate'),
      L('测试规定程序应该做什么，Agent 决定怎么改代码。在这个本地原型里，运行 Agent 的宿主程序负责执行 pytest，只有当前补丁通过检查才能导出。', 'Tests specify the expected behavior. The agent chooses how to implement it. In this local prototype, the host runs pytest and only exports a patch that passes in its current form.'),
    ],
  ]
  return `<article class="gem">
    <a class="lab-back" href="${zh ? '/zh' : ''}/lab.html">← Lab</a>
    <header class="gem-intro">
      <div>
        <strong class="gem-prize">${L('Kaggle 银牌', 'Kaggle Silver Medal')}</strong>
        <h1>Google <span>·</span> The Gemma 4 Developer Agent Competition</h1>
        <p class="gem-rank"><b>163</b> / 7,142 ${L('支队伍 · 个人参赛', 'teams · Solo entry')}</p>
        <p>${L('我独立参加了 Google 在 Kaggle 举办的这场比赛。任务是让 Gemma 4 根据真实代码仓库里的问题描述，自主查找文件、修改代码并交付补丁。', 'I competed solo in this Google competition on Kaggle. I built a Gemma 4 agent that reads an issue from a real repository, finds the relevant code and produces a patch.')}</p>
      </div>
      <a href="${certificate}" target="_blank" rel="noopener"><img width="4800" height="2960" src="${certificate}" alt="${L('查看 Kaggle 银牌证书原图','Open the full Kaggle silver medal certificate')}"></a>
    </header>
    ${scenes.map(([title, intro], i) => `<section class="gem-scene" aria-labelledby="gem-${i}">
      <h2 id="gem-${i}"><span>0${i+1}</span> ${title}</h2>
      <p>${intro}</p>
      <div class="gem-board">
        <div class="phase"></div>
        <svg class="art" role="img" aria-label="${title}" viewBox="0 0 780 322"></svg>
        <div class="caption" aria-live="polite"></div>
        <div class="gem-controls">
          <button type="button" class="pause">${L('播放','Play')}</button>
          <input type="range" min="0" max="14" step=".01" value="0" aria-label="${title} · ${L('进度','Timeline')}">
          <button type="button" class="again">↻ ${L('重播','Replay')}</button>
        </div>
      </div>
${i===1 ? `<label>${L('Hard 上次超时前','Before Hard timed out')} <select>
        <option value="8">${L('已生成补丁','Patch produced')}</option>
        <option value="6">${L('未生成补丁','No patch')}</option>
      </select></label>
      <small>${L('模拟对照。评测实验中为后续每题预留 4 分钟，每题分配 4–8 分钟。正式参赛时采用固定的 6 分钟上限。','Simulation. In evaluation runs I reserved four minutes per remaining task and allocated four to eight minutes each. The competition entry used a fixed six-minute cap.')}</small>` : ''}
    </section>`).join('')}
  </article>`
}
