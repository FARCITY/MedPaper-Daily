const NAME="MedPaper-Daily", SOURCE="Europe PMC · CAR-T 题录快照 · 2026-12-23", SAMPLE="\"pmid\",\"title\",\"journal\",\"date\",\"abstract\"\r\n\"43163840\",\"EEG in immune effector cell-associated neurotoxicity syndrome after CAR T-cell therapy: Risk stratification and clinical applications.\",\"Clinical neurophysiology practice\",\"2026-11-30\",\"\"\r\n\"43044617\",\"Natural ligand-based CAR T-cell therapy targeting BCMA and TACI for relapsed or refractory multiple myeloma (TriPRIL): a non-randomised, phase 1, first-in-human trial.\",\"Lancet (London, England)\",\"2026-11-17\",\"\"\r\n\"43214676\",\"Chimeric antigen receptor macrophages: Basic mechanisms and cutting-edge advances in multidisease therapy.\",\"Bioactive materials\",\"2026-12-08\",\"\"\r\n\"43110741\",\"Growth-enhanced digital immunoassay for rapid and ultrasensitive detection of cytokine panel.\",\"Biosensors & bioelectronics\",\"2026-11-26\",\"\"\r\n\"42890454\",\"In vivo CAR-T for the treatment of autoimmune diseases: Current progress and future directions.\",\"Genes & diseases\",\"2026-05-19\",\"\"\r\n\"43219666\",\"Secondary central nervous system involvement in patients with primary mediastinal large B-cell lymphoma: a multicentre retrospective cohort study.\",\"EClinicalMedicine\",\"2026-12-11\",\"\"\r\n\"43217077\",\"Low-incidence adverse events (AEs): An emerging challenge in chimeric antigen receptor T-cell (CAR-T) therapy.\",\"Cancer pathogenesis and therapy\",\"2026-07-28\",\"\"\r\n\"43084861\",\"Quantification of chimeric antigen receptor modified T-cell potency and proliferation using a high-throughput benchtop image cytometry assay.\",\"Cytotherapy\",\"2026-08-27\",\"\"\r\n\"43072454\",\"Rewiring resistance in solid tumors: CAR-NK strategies for immune evasion and tumor microenvironmental barriers.\",\"Advanced drug delivery reviews\",\"2026-11-23\",\"\"";

const TOPICS = {
  "papers": [
    {
      "pmid": "32556247",
      "group": 0,
      "label": "双靶点 CAR-T 初期报告",
      "design": "单臂 I/IIa 期",
      "question": "33 人入组、28 人接受输注。按哪一个分母描述治疗后的结局？",
      "title": "Optimized tandem CD19/CD20 CAR-engineered T cells in refractory/relapsed B-cell lymphoma.",
      "date": "2020-10-01",
      "journal": "Blood",
      "abstract": "",
      "ids": [
        "NCT03097770"
      ]
    },
    {
      "pmid": "41804087",
      "group": 0,
      "label": "双靶点 CAR-T 五年随访",
      "design": "单中心单臂长期随访",
      "question": "和早期报告共用登记号。研究人群、入组截止日、时间起点和失访情况是否一致？",
      "title": "Five-Year Follow-Up: Tandem CD19/CD20 CAR T Therapy Enduring Impact on Refractory/Relapsed Non-Hodgkin Lymphoma.",
      "date": "2026-03-09",
      "journal": "Am J Hematol",
      "abstract": "",
      "ids": [
        "NCT03097770"
      ]
    },
    {
      "pmid": "41986386",
      "group": 0,
      "label": "复发难治 B 细胞淋巴瘤的新队列",
      "design": "开放标签、非随机 I/II 期",
      "question": "独立登记的 23 人队列。缺少同期随机对照时，哪些结论仍需验证？",
      "title": "Demethylation-primed tandem CD19/CD20 CAR T cells in relapsed/refractory B-cell lymphoma: a phase I/II trial.",
      "date": "2026-04-15",
      "journal": "Nat Commun",
      "abstract": "",
      "ids": [
        "NCT04697940"
      ]
    },
    {
      "pmid": "33820822",
      "group": 1,
      "label": "既往未用 PD-1 抑制剂的患者",
      "design": "随机 II 期延长随访",
      "question": "核对 61 人随机队列的入组条件。完全缓解和无进展生存分别回答什么问题？",
      "title": "Improved clinical outcome in a randomized phase II study of anti-PD-1 camrelizumab plus decitabine in relapsed/refractory Hodgkin lymphoma.",
      "date": "2021-04-01",
      "journal": "J Immunother Cancer",
      "abstract": "",
      "ids": [
        "NCT02961101",
        "NCT03250962"
      ]
    },
    {
      "pmid": "33674274",
      "group": 1,
      "label": "PD-1 单药后进展或复发",
      "design": "既往治疗后队列",
      "question": "两篇论文都列出两个登记号。为何不能把既往接受过 PD-1 治疗者与未接受者直接合并？",
      "title": "Efficacy of Decitabine plus Anti-PD-1 Camrelizumab in Patients with Hodgkin Lymphoma Who Progressed or Relapsed after PD-1 Blockade Monotherapy.",
      "date": "2021-03-05",
      "journal": "Clin Cancer Res",
      "abstract": "",
      "ids": [
        "NCT02961101",
        "NCT03250962"
      ]
    },
    {
      "pmid": "29138340",
      "group": 2,
      "label": "胆道肿瘤中的 EGFR CAR-T",
      "design": "I 期临床研究",
      "question": "核对胆管癌与胆囊癌构成。登记中的实体瘤人群比论文分析人群宽多少？",
      "title": "Phase I Study of Chimeric Antigen Receptor-Modified T Cells in Patients with EGFR-Positive Advanced Biliary Tract Cancers.",
      "date": "2017-11-14",
      "journal": "Clin Cancer Res",
      "abstract": "",
      "ids": [
        "NCT01869166"
      ]
    },
    {
      "pmid": "32527643",
      "group": 2,
      "label": "转移性胰腺癌中的 EGFR CAR-T",
      "design": "I 期临床研究",
      "question": "与胆道肿瘤论文共用登记号。入组人数和可评价人数不同，如何解释分母变化？",
      "title": "Anti-EGFR chimeric antigen receptor-modified T cells in metastatic pancreatic carcinoma: A phase I clinical trial.",
      "date": "2020-06-09",
      "journal": "Cytotherapy",
      "abstract": "",
      "ids": [
        "NCT01869166"
      ]
    },
    {
      "pmid": "40679256",
      "group": 2,
      "label": "胆道肿瘤免疫治疗与基线血钠",
      "design": "回顾性队列",
      "question": "回顾 112 位患者的观察资料。如何区分一般预后关联与治疗特异的预测价值？",
      "title": "Hyponatremia predicts immunotherapy resistance in biliary tract cancer.",
      "date": "2025-07-18",
      "journal": "Hum Vaccin Immunother",
      "abstract": "",
      "ids": []
    }
  ],
  "groupNames": [
    "B 细胞淋巴瘤 · CD19/CD20",
    "经典霍奇金淋巴瘤 · PD-1",
    "胰胆肿瘤 · 免疫治疗"
  ],
  "sample": null
};
