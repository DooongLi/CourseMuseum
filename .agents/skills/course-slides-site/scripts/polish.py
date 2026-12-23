"""First-pass terminology cleanup. Inspect against the English before publishing."""
import re
TERMS=dict(x.split('=',1) for x in '''变形金刚=Transformer
变压器=Transformer
变换器=Transformer
乙醚网=以太网
艺术的多模态=先进的多模态
注意力的机制=注意力机制
词元化器=分词器
词元化=分词
点产品=点积
初级模型=基础模型
语言模特儿=语言模型
语言模式=语言模型
大型语言模式=大语言模型
奖励模式=奖励模型
世界模式=世界模型
训练有素的=训练好的
培训前=预训练
培训后=后训练
培训=训练
事先训练=预训练
预先训练=预训练
平行主义=并行
平行性=并行性
管道平行=流水线并行
管道并行=流水线并行
数据平行=数据并行
模式平行=模型并行
张量平行=张量并行
模型平行=模型并行
普通爬行=Common Crawl
普通爬虫=Common Crawl
罕见的令牌=低频词元
数据混合物=数据配比
批量大小=批量
批量尺寸=批量
损失功能=损失函数
学习速度=学习率
嵌入物=嵌入向量
嵌入式矢量=嵌入向量
推论=推理
微调谐=微调
缩放定律=缩放律
缩放法则=缩放律
缩放法律=缩放律
潜在的空间=潜空间
潜在空间=潜空间
潜伏空间=潜空间
注意力力=注意力
多模式模型=多模态模型
多模式数据=多模态数据
多种模式的=多模态的
矢量=向量
取样=采样
图象=图像
噪音=噪声
标准正常分布=标准正态分布
记忆带宽=内存带宽
记忆体=内存
高速缓存=缓存
非常非常=非常
基本上基本上=基本上
的话的话=的话
您=你'''.splitlines())
RULES={
'architectur':('建筑结构|建筑物|建筑|体系结构','架构'),
'tokeniz':('标致器|标记器|令牌器|分词器器|象征器|符号器|代币器','分词器'),
'token':('象征性|象征|符号|代币|令牌|标志|标记|筹码|纪念币','词元'),
'tensor':('收发率|高压器|拉伸器?|高压器|抗热器|收发器|紧张器|张力器?|传感器|张量器|腾索尔|感应器','张量'),
'parallel':('平行主义|平行|并行主义','并行'),
'pipeline':('管道|管线','流水线'),
'shard':('碎片|碎裂|分片化|分割成碎片|磨损','分片'),
'spars':('垃圾邮件|垃圾|稀有|稀少|疏松|稀疏性性','稀疏'),
'context':('背景|语境','上下文'),
'attention':('注意(?!力|到|事项)|关注机制','注意力'),
'inference':('推断|推理过程过程','推理'),
'embedding':('嵌入式(?!系统)|嵌入物','嵌入向量'),
'mixture of experts':('专家的混合|专家组合|专家混合体','混合专家'),
'convolution':('进化|回旋|卷积物|卷绕','卷积'),
'multimodal':('多式联运|多模式|多元模式|多种模式','多模态'),
'generaliz':('通缩|普遍化|概括化|一般化|通用化|广义化','泛化'),
'prompt':('提示符|迅速|提示(?!词)','提示词'),
'policy':('政策','策略'),
'probability':('机率','概率'),
'distribution':('分配|分发','分布'),
'regulariz':('正规化|规范化|常规化','正则化'),
'normaliz':('正常化','归一化'),
'classification':('阶级','分类'),
'gradient':('坡度','梯度'),
'activation':('启动值|激活作用|活化','激活'),
'fine-tun':('精密调整|精细调整|微调音|微调谐','微调'),
'throughput':('生产量|吞吐量量','吞吐量'),
'latency':('暂时性|潜伏期|潜伏时间|等待时间','延迟'),
'parameter':('参量','参数'),
'offset':('抵消','偏移量'),
'hugging face':('拥抱脸|拥抱面孔|拥抱的脸|哈金斯面部','Hugging Face'),
'compute':('计算机资源','算力资源'),
'vocab':('词汇量表|词汇表','词表'),
'logit':('逻辑学|逻辑值','logit'),
'epoch':('时代|纪元','轮次'),
'head dimension':('头部尺寸|头部维度','每个头的维度'),
'optimizer':('最优化器','优化器')}
SHORT={'OK.':'好。','Yeah.':'对。','All right.':'好。','Great.':'很好。','[APPLAUSE]':'[掌声]','[LAUGHTER]':'[笑声]','Any questions?':'大家有什么问题吗？','Does that make sense?':'这样解释清楚吗？','Thank you.':'谢谢大家。'}
def polish(en,z):
    if en in SHORT:return SHORT[en]
    low=en.lower()
    z=re.sub('[\ue000-\uf8ff]','',z).strip()
    for a,b in TERMS.items():z=z.replace(a,b)
    for k,(pat,v) in RULES.items():
        if k in low:z=re.sub(pat,v,z)
    if 'communication' in low and 'gpu' in low:z=z.replace('沟通','通信')
    if 'agent' in low:z=re.sub('代理人|特工|代理商|物剂|代理(?!商)','智能体',z)
    if 'frame' in low and 'framework' not in low:z=z.replace('框架','帧')
    if 'state of the art' in low:z=z.replace('艺术','最先进的')
    if 'slide' in low:z=z.replace('滑道','幻灯片').replace('滑梯','幻灯片')
    if 'memory' in low and re.search('gpu|bandwidth|dram|hbm|byte|cache|usage|shared|access|read|write|compute',low):
        z=z.replace('记忆','内存')
    z=re.sub(r'(?<=[一-龥]) +(?=[一-龥])','',z)
    z=re.sub(r'(?<=[一-龥])\.(?!\d)','。',z)
    z=re.sub(r'(?<!\d),(?!\d)|(?<=[一-龥]),', '，',z)
    z=re.sub(r'([，。！？：；]) +',r'\1',z.translate(str.maketrans(':;?!','：，？！')))
    z=re.sub(r'^(所以，|那么，|好吧，|实际上，|基本上，|你知道，|然后，){1,3}(?=.{10})','',z)
    z=z.replace('注意力力','注意力').replace('注意力到','注意到').replace('也就是说，也就是说','也就是说').replace('词元词元','词元').replace('并行并行','并行').replace('。。”','。”')
    if z and z[-1] not in '。！？…，：”])）.、' and en.endswith(('.','?','!')):z+=dict(zip('.?!','。？！'))[en[-1]]
    return z
