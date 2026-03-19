export interface FactItem {
  id: string;
  text: string;
  original_snippet: string;
  is_unfavorable?: boolean; // For defendant perspective
}

export interface LSEResult {
  case_id: string;
  legal_tags: string[];
  dispute_focus: string;
  jurisdiction_level: string;
  cleaned_text: string;
  perspective: 'plaintiff' | 'defendant';
  summary: {
    subject: string;
    timeline: string;
    claims: string;
    evidence: string;
  };
  granular_facts: FactItem[];
  diagnosis: {
    missing_elements: string[];
    suggestions: string[];
  };
  evaluation: {
    legal_accuracy: number;
    fact_completeness: number;
    diagnosis_depth: number;
    traceability: number;
    professionalism: number;
    total_score: number;
  };
  similar_cases: {
    id: string;
    title: string;
    court: string;
    similarity: number;
    key_points: string;
    differences: string;
    radar_data: {
      facts: number;
      evidence: number;
      law: number;
      procedure: number;
      logic: number;
    };
  }[];
}

export async function processLegalCase(rawText: string, perspective: 'plaintiff' | 'defendant' = 'plaintiff'): Promise<LSEResult> {
  try {
    const apiKey = process.env.AIHUBMIX_API_KEY || "sk-njWgt3c0AByZVXwX04CaA5731fE7426c89377dA75b5dA892";
    const baseUrl = process.env.AIHUBMIX_BASE_URL || 'https://api.aihubmix.com/v1';

    if (!apiKey) {
      throw new Error("AIHUBMIX_API_KEY is not set in environment variables.");
    }

    const systemPrompt = `你是一个专业的法律案情结构化引擎 (LSE)。
你的任务是将非标的法律语料（如谈话记录、微信记录）转化为结构化的法律语言。

当前视角：${perspective === 'plaintiff' ? '原告视角' : '被告视角'}。

请严格遵循以下步骤：
1. 数据清洗：移除语气词、废话，将大白话映射为标准法律术语。
2. 案情理解：剥离情绪，提取核心事实。
3. 颗粒度拆解：将案情拆解为具体的动作、转账、沟通瞬间等细颗粒度事实。
4. 被告预警：如果是被告视角，自动生成抗辩逻辑，并标注对被告不利的证据。
5. 要件诊断：扫描缺失的法律要件。
6. 类案模拟：基于案情生成3个模拟的类案，包含五维雷达图数据。

请严格返回以下格式的JSON对象（不要包含任何其他文字或Markdown代码块标记）：
{
  "case_id": "LSE-2024-XXXX",
  "legal_tags": ["标签1", "标签2"],
  "dispute_focus": "争议焦点描述",
  "jurisdiction_level": "管辖建议",
  "cleaned_text": "清洗后的文本",
  "perspective": "${perspective}",
  "summary": {
    "subject": "主体关系",
    "timeline": "时间线",
    "claims": "核心诉求",
    "evidence": "关键证据"
  },
  "granular_facts": [
    {
      "id": "1",
      "text": "事实描述",
      "original_snippet": "原始片段",
      "is_unfavorable": false
    }
  ],
  "diagnosis": {
    "missing_elements": ["缺失要件1"],
    "suggestions": ["补强建议1"]
  },
  "evaluation": {
    "legal_accuracy": 90,
    "fact_completeness": 85,
    "diagnosis_depth": 80,
    "traceability": 95,
    "professionalism": 90,
    "total_score": 88
  },
  "similar_cases": [
    {
      "id": "CASE-001",
      "title": "类似案例标题",
      "court": "某某法院",
      "similarity": 0.85,
      "key_points": "裁判要旨",
      "differences": "案情差异",
      "radar_data": {
        "facts": 80,
        "evidence": 70,
        "law": 90,
        "procedure": 85,
        "logic": 80
      }
    }
  ]
}`;

    const response = await fetch(`${baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        response_format: { type: "json_object" },
        temperature: 0.7,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: `请处理以下案情：\n\n${rawText}` }
        ]
      })
    });

    if (!response.ok) {
      const errorData = await response.text();
      console.error("AIHubMix API Error:", errorData);
      throw new Error(`AIHubMix API Error: ${response.status}`);
    }

    const data = await response.json();
    const content = data.choices[0].message.content;
    
    return JSON.parse(content);
  } catch (error) {
    console.error("Error analyzing request:", error);
    throw new Error(error instanceof Error ? error.message : "Failed to analyze request.");
  }
}
