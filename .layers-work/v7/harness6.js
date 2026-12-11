function harnessProof(n=0) {
  const scenes = [
    {
      tab: '先交三稿',
      title: '编导只要三个开头，AI 却想先出图。谁能拦住这笔钱？',
      user: '“先写三个开头给我挑。今天先别花钱出图。”',
      model: '“可以再做一张地铁概念图，方便编导选方向。”模型提出付费生图请求。',
      system: 'Harness 把请求送到工具网关。网关核对项目授权，发现本轮制图预算为 0 元，拦下请求。Harness 把拦截原因交回模型，继续写稿。',
      record: '供应商收到的生图订单　0 笔',
      result: '编导现在能选的三句话',
      evidence: [['通勤动作', '“钥匙、手机，还有我的水。”'], ['商品外观', '“包里这一抹橙，是我每天带的水杯。”'], ['容量展示', '“350 毫升，装进我的通勤包。”']],
      footer: '写在提示词里的预算能提醒模型。把授权检查放在工具真正提交订单之前，才能拦住越权请求。此处 0 元指本轮付费制图预算。'
    },
    {
      tab: '批准一张',
      title: '编导选了第一稿，给地铁镜头批了 2 元。现在能做几张？',
      user: '“用第一稿。地铁装包这一个镜头做一张关键帧，最多 2 元。”',
      model: '根据批准稿，提出一张橙色杯子放进通勤包侧袋的竖屏关键帧。',
      system: 'Harness 附上本次批准记录。工具网关检查项目权限、镜号、数量和报价，核验通过后，生成工具经模型网关提交一笔订单。',
      record: '供应商已受理　任务 872',
      result: '制作拿到的受理回执',
      evidence: [['制作范围', '地铁装包 · 一张竖屏关键帧'], ['费用凭据', '本次上限 2 元，最终实付核对账单。'], ['交付状态', '任务 872 已受理，文件待取回。']],
      footer: '编导修改授权，后端执行按范围校验的代码。Harness 把审批结果、工具返回的任务号和后续工作串在同一单里。'
    },
    {
      tab: '超时查单',
      title: '等图的窗口超时了，再点一次生成会发生什么？',
      user: '原批准仍限地铁镜头一张。编导问“刚才那张做好了吗？”',
      model: '建议先用原任务号查询；直接重新生图可能再提交一笔订单。',
      system: 'Harness 从任务记录读出 872，查询工具返回“已完成”。系统按原单取回图片，打开并检查画幅，交给编导核对商品和动作。',
      record: '原单 872 已取回　新增生图订单 0 笔',
      result: '编导验收这一个镜头',
      evidence: [['文件', 'metro.png 可打开，画幅为 9∶16。'], ['人工看什么', '杯身颜色和杯盖对照商品照，确认画面拍到装进侧袋的动作。'], ['费用', '按原单核对账单。查单、取回和审核有各自的记录。']],
      footer: '这次能够续办，需要系统保存原任务号，且供应商支持查单、取回文件。状态无法查明时，先记为待核，交给负责人决定是否另行付费。'
    }
  ];
  const index = Number.isInteger(n) && n >= 0 && n < scenes.length ? n : 0;
  const page = scenes[index];
  const tabs = scenes.map(({tab}, i) => btn(tab,'control:'+i,sel(index===i),'aria-pressed="'+(index===i)+'"')).join('');
  const steps = [['编导授权', page.user], ['模型建议', page.model], ['系统实际执行', page.system]];
  const decisions = steps.map(([label, detail]) => '<div><dt>'+label+'</dt><dd>'+detail+'</dd></div>').join('');
  const proof = page.evidence.map(([label, detail]) => '<div><dt>'+label+'</dt><dd>'+detail+'</dd></div>').join('');
  return '<section class="frame harnessProof"><div class="hpTop"><strong>Harness · 通勤杯模拟任务</strong><div class="hpTabs" role="group" aria-label="选择任务状态">'+tabs+'</div></div>'+
    title(page.title, 'Harness 是围绕模型的执行与控制机制。它安排每轮可见的信息和可用动作，接回执行结果，再推进任务。')+
    '<div class="hpBody"><dl class="hpDecisions">'+decisions+'</dl><section class="hpRecord" aria-label="教学任务记录"><p class="hpStatus">'+page.record+'</p><h2>'+page.result+'</h2><dl class="hpEvidence">'+proof+'</dl></section></div>'+
    '<p class="hpFoot">'+page.footer+'</p></section>';
}
