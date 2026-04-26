
export interface CropProtocol {
  name: string;
  nameEn: string;
  season: string;
  seasonEn: string;
  variety: string;
  seedRate: string;
  seedRateEn: string;
  fertilizer: {
    urea: string;
    dap: string;
    potash: string;
    organic?: string;
    organicEn?: string;
  };
  fertilizerSchedule?: {
    stage: string;
    stageEn: string;
    description: string;
    descriptionEn: string;
  }[];
  soilRequirement: string;
  soilRequirementEn: string;
  nutrientProfile: {
    nitrogen: string;
    phosphorus: string;
    potassium: string;
    ph: string;
  };
  irrigation: string;
  irrigationEn: string;
  irrigationSchedule?: string[];
  irrigationScheduleEn?: string[];
  duration: string;
  durationEn: string;
  cost: string;
  yield: string;
  yieldEn: string;
  profit: string;
  hindiGuide: string;
  englishGuide: string;
  pestsAndDiseases?: {
    name: string;
    nameEn: string;
    description: string;
    descriptionEn: string;
    treatment: string;
    treatmentEn: string;
  }[];
  sowingTime?: string;
  sowingTimeEn?: string;
  harvestTime?: string;
  harvestTimeEn?: string;
  waterRequirement?: string;
  waterRequirementEn?: string;
  pricePerQuintal?: string;
}

export interface MandiData {
  name: string;
  majorCrops: {
    crop: string;
    priceRange: string;
  }[];
}

export interface DistrictData {
  name: string;
  soil: string;
  rainfall: string;
  climate: string;
  majorCrops: string[];
  topProfitable: string;
  mandis: MandiData[];
}

export const JHARKHAND_DISTRICTS: Record<string, DistrictData> = {
  "Ranchi": {
    name: "Ranchi",
    soil: "Red Loamy Soil (लाल दोमट मिट्टी)",
    rainfall: "1200 - 1400 mm",
    climate: "Sub-tropical, Pleasant",
    majorCrops: ["Rice (धान)", "Maize (मकई)", "Vegetables (सब्जियां)", "Pulses (दालें)"],
    topProfitable: "Off-season Vegetables (Tomato, Pea, Cauliflower)",
    mandis: [
      { name: "Pandra Mandi (Ranchi)", majorCrops: [{ crop: "Rice", priceRange: "₹2200-2600" }, { crop: "Tomato", priceRange: "₹1500-3000" }] },
      { name: "Bero Mandi", majorCrops: [{ crop: "Vegetables", priceRange: "Varies" }] }
    ]
  },
  "Hazaribagh": {
    name: "Hazaribagh",
    soil: "Red & Sandy Soil (लाल और रेतीली मिट्टी)",
    rainfall: "1150 - 1250 mm",
    climate: "Moderate",
    majorCrops: ["Rice", "Wheat", "Oilseeds", "Potato"],
    topProfitable: "Potato & Mustard",
    mandis: [
      { name: "Hazaribagh Bazar Samiti", majorCrops: [{ crop: "Potato", priceRange: "₹800-1200" }, { crop: "Mustard", priceRange: "₹5000-5800" }] }
    ]
  },
  "Dhanbad": {
    name: "Dhanbad",
    soil: "Laterite & Sandy Soil (लैटेराइट और रेतीली मिट्टी)",
    rainfall: "1200 mm",
    climate: "Hot & Humid",
    majorCrops: ["Paddy (धान)", "Maize (मक्का)", "Wheat (गेहूं)", "Tomato (टमाटर)"],
    topProfitable: "Paddy & Tomato",
    mandis: [
      { name: "Dhanbad Bazar Samiti", majorCrops: [{ crop: "Paddy", priceRange: "₹1800-2200" }, { crop: "Wheat", priceRange: "₹2100-2400" }, { crop: "Tomato", priceRange: "₹1200-2500" }] },
      { name: "Barwadda Mandi", majorCrops: [{ crop: "Vegetables", priceRange: "₹800-1500" }] }
    ]
  },
  "Giridih": {
    name: "Giridih",
    soil: "Red Micaceous Soil",
    rainfall: "1100 mm",
    climate: "Dry & Warm",
    majorCrops: ["Rice", "Maize", "Urad", "Moong"],
    topProfitable: "Pulses (Dal)",
    mandis: [
      { name: "Giridih Mandi", majorCrops: [{ crop: "Urad", priceRange: "₹6000-7500" }, { crop: "Moong", priceRange: "₹7000-8500" }] }
    ]
  },
  "Deoghar": {
    name: "Deoghar",
    soil: "Sandy Loams",
    rainfall: "1050 mm",
    climate: "Sub-humid",
    majorCrops: ["Rice", "Maize", "Sugarcane"],
    topProfitable: "Sugarcane",
    mandis: [
      { name: "Deoghar Bazar Samiti", majorCrops: [{ crop: "Sugarcane", priceRange: "₹300-400 (per quintal)" }, { crop: "Paddy", priceRange: "₹1900-2300" }] }
    ]
  },
  "East Singhbhum": {
    name: "East Singhbhum (Jamshedpur)",
    soil: "Red Gravelly Soil",
    rainfall: "1300 mm",
    climate: "Humid",
    majorCrops: ["Rice", "Pulses", "Oilseeds"],
    topProfitable: "Rice",
    mandis: [
      { name: "Parsudih Mandi (Jamshedpur)", majorCrops: [{ crop: "Rice", priceRange: "₹2400-2800" }, { crop: "Mustard", priceRange: "₹5500-6000" }] }
    ]
  },
  "West Singhbhum": {
    name: "West Singhbhum (Chaibasa)",
    soil: "Red & Yellow Soil",
    rainfall: "1400 mm",
    climate: "Dense Forest Influence",
    majorCrops: ["Rice", "Maize", "Minor Millets"],
    topProfitable: "Rice & Forest Produce",
    mandis: [
      { name: "Chaibasa Mandi", majorCrops: [{ crop: "Rice", priceRange: "₹2000-2400" }, { crop: "Maize", priceRange: "₹1700-1900" }] }
    ]
  },
  "Palamu": {
    name: "Palamu",
    soil: "Alluvial & Red Soil",
    rainfall: "900 - 1000 mm",
    climate: "Arid/Dry",
    majorCrops: ["Maize", "Wheat", "Gram (Chana)", "Arhar"],
    topProfitable: "Pulses (Chana/Arhar)",
    mandis: [
      { name: "Medininagar Mandi", majorCrops: [{ crop: "Gram", priceRange: "₹4800-5500" }, { crop: "Arhar", priceRange: "₹7000-9000" }] }
    ]
  },
  "Gumla": {
    name: "Gumla",
    soil: "Laterite & Red Soil",
    rainfall: "1350 mm",
    climate: "Cooler Plateau",
    majorCrops: ["Rice", "Niger", "Maize", "Vegetables"],
    topProfitable: "Niger & Off-season Vegetables",
    mandis: [
      { name: "Gumla Mandi", majorCrops: [{ crop: "Niger", priceRange: "₹6000-7000" }, { crop: "Tomato", priceRange: "₹1000-2500" }] }
    ]
  },
  "Bokaro": {
    name: "Bokaro",
    soil: "Sandy & Clayey Loam",
    rainfall: "1180 mm",
    climate: "Sub-tropical",
    majorCrops: ["Rice", "Wheat", "Maize"],
    topProfitable: "Rice",
    mandis: [
      { name: "Chas Mandi", majorCrops: [{ crop: "Rice", priceRange: "₹2100-2500" }, { crop: "Wheat", priceRange: "₹2200-2400" }] }
    ]
  },
  "Godda": {
    name: "Godda",
    soil: "Alluvial & Clayey",
    rainfall: "1100 mm",
    climate: "Rich Plains",
    majorCrops: ["Rice", "Wheat", "Sugarcane", "Mango"],
    topProfitable: "Mango & Wheat",
    mandis: [
      { name: "Godda Mandi", majorCrops: [{ crop: "Wheat", priceRange: "₹2150-2400" }, { crop: "Mango", priceRange: "Market dependent" }] }
    ]
  },
  "Sahibganj": {
    name: "Sahibganj",
    soil: "Ganga Alluvial (जलोढ़ मिट्टी)",
    rainfall: "1250 mm",
    climate: "Riverine Humid",
    majorCrops: ["Rice", "Wheat", "Jute", "Mustard"],
    topProfitable: "Jute & Mustard",
    mandis: [
      { name: "Sahibganj Mandi", majorCrops: [{ crop: "Jute", priceRange: "₹5000-7000" }, { crop: "Mustard", priceRange: "₹5600-6200" }] }
    ]
  },
  "Dumka": {
    name: "Dumka",
    soil: "Red Loamy & Sandy",
    rainfall: "1200 mm",
    climate: "Sub-humid",
    majorCrops: ["Rice", "Maize", "Mustard"],
    topProfitable: "Rice & Mustard",
    mandis: [
      { name: "Dumka Mandi", majorCrops: [{ crop: "Mustard", priceRange: "₹5500-6000" }, { crop: "Maize", priceRange: "₹1800-2100" }] }
    ]
  },
  "Khunti": {
    name: "Khunti",
    soil: "Red Soil",
    rainfall: "1300 mm",
    climate: "Plateau Climate",
    majorCrops: ["Rice", "Lac", "Vegetables"],
    topProfitable: "Lac (लाह) & Vegetables",
    mandis: [
      { name: "Khunti Mandi", majorCrops: [{ crop: "Lac", priceRange: "₹200-400 (per kg)" }, { crop: "Ginger", priceRange: "₹3000-6000" }] }
    ]
  },
  "Lohardaga": {
    name: "Lohardaga",
    soil: "Red & Laterite",
    rainfall: "1250 mm",
    climate: "Plateau",
    majorCrops: ["Rice", "Potato", "Vegetables"],
    topProfitable: "Potato & Off-season Seeds",
    mandis: [
      { name: "Lohardaga Mandi", majorCrops: [{ crop: "Potato", priceRange: "₹1000-1500" }, { crop: "Peas", priceRange: "₹3000-5000" }] }
    ]
  },
  "Simdega": {
    name: "Simdega",
    soil: "Red Gravelly",
    rainfall: "1400 mm",
    climate: "High Rainfall Zone",
    majorCrops: ["Rice", "Maize", "Pulses"],
    topProfitable: "Rice",
    mandis: [
      { name: "Simdega Mandi", majorCrops: [{ crop: "Rice", priceRange: "₹1900-2300" }] }
    ]
  },
  "Latehar": {
    name: "Latehar",
    soil: "Red Soil",
    rainfall: "1200 mm",
    climate: "Forest Influenced",
    majorCrops: ["Rice", "Maize", "Forest Produce"],
    topProfitable: "Forest Produce & Pulses",
    mandis: [
      { name: "Latehar Mandi", majorCrops: [{ crop: "Mahua", priceRange: "Varies" }, { crop: "Rice", priceRange: "₹2000-2400" }] }
    ]
  },
  "Garhwa": {
    name: "Garhwa",
    soil: "Sandy Loam",
    rainfall: "950 mm",
    climate: "Dry Zone",
    majorCrops: ["Maize", "Wheat", "Gram"],
    topProfitable: "Wheat & Gram",
    mandis: [
      { name: "Garhwa Mandi", majorCrops: [{ crop: "Wheat", priceRange: "₹2200-2500" }, { crop: "Gram", priceRange: "₹5000-6000" }] }
    ]
  },
  "Chatra": {
    name: "Chatra",
    soil: "Red & Laterite",
    rainfall: "1150 mm",
    climate: "Mixed Forest",
    majorCrops: ["Rice", "Maize", "Oilseeds"],
    topProfitable: "Oilseeds",
    mandis: [
      { name: "Chatra Mandi", majorCrops: [{ crop: "Mustard", priceRange: "₹5400-5900" }] }
    ]
  },
  "Koderma": {
    name: "Koderma",
    soil: "Red Micaceous",
    rainfall: "1100 mm",
    climate: "Dry High Plateau",
    majorCrops: ["Rice", "Maize", "Wheat"],
    topProfitable: "Wheat",
    mandis: [
      { name: "Koderma Mandi", majorCrops: [{ crop: "Wheat", priceRange: "₹2200-2400" }] }
    ]
  },
  "Saraikela Kharsawan": {
    name: "Saraikela Kharsawan",
    soil: "Red & Yellow Soil",
    rainfall: "1350 mm",
    climate: "Humid",
    majorCrops: ["Rice", "Pulses", "Maize"],
    topProfitable: "Rice",
    mandis: [
      { name: "Saraikela Mandi", majorCrops: [{ crop: "Rice", priceRange: "₹2100-2500" }] }
    ]
  },
  "Jamtara": {
    name: "Jamtara",
    soil: "Sandy Loam",
    rainfall: "1200 mm",
    climate: "Sub-humid",
    majorCrops: ["Rice", "Vegetables", "Maize"],
    topProfitable: "Vegetables",
    mandis: [
      { name: "Jamtara Mandi", majorCrops: [{ crop: "Tomato", priceRange: "₹1000-2400" }] }
    ]
  },
  "Ramgarh": {
    name: "Ramgarh",
    soil: "Red Loamy",
    rainfall: "1200 mm",
    climate: "Plateau Sub-tropical",
    majorCrops: ["Rice", "Maize", "Vegetables"],
    topProfitable: "Off-season Vegetables",
    mandis: [
      { name: "Ramgarh Mandi", majorCrops: [{ crop: "Tomato", priceRange: "₹1200-2800" }, { crop: "Ginger", priceRange: "₹4000-7000" }] }
    ]
  },
  "Pakur": {
    name: "Pakur",
    soil: "Ganga Alluvial",
    rainfall: "1250 mm",
    climate: "Riverine Humid",
    majorCrops: ["Rice", "Wheat", "Mustard"],
    topProfitable: "Rice & Mustard",
    mandis: [
      { name: "Pakur Mandi", majorCrops: [{ crop: "Rice", priceRange: "₹1900-2400" }, { crop: "Mustard", priceRange: "₹5600-6100" }] }
    ]
  }
};

export const CROP_PROTOCOLS: Record<string, CropProtocol> = {
  "Paddy (धान)": {
    name: "Paddy (धान)",
    nameEn: "Paddy (Rice)",
    season: "Kharif",
    seasonEn: "Kharif (Monsoon)",
    variety: "IR-36, MTU-1010, Sahbhagi",
    seedRate: "8-10 kg per acre",
    seedRateEn: "8-10 kg per acre",
    fertilizer: {
      urea: "110 kg",
      dap: "55 kg",
      potash: "35 kg"
    },
    fertilizerSchedule: [
      { 
        stage: "Basal Dose (बुवाई के समय)", 
        stageEn: "Basal Dose",
        description: "DAP (55kg) + Potash (35kg) + 1/3 Urea (35kg)",
        descriptionEn: "DAP (55kg) + Potash (35kg) + 1/3 Urea (35kg)"
      },
      { 
        stage: "Tillering (20-25 दिन)", 
        stageEn: "Tillering (20-25 days)",
        description: "1/3 Urea (35kg)",
        descriptionEn: "1/3 Urea (35kg)"
      },
      { 
        stage: "Panicle Initiation (50-60 दिन)", 
        stageEn: "Panicle Initiation (50-60 days)",
        description: "1/3 Urea (40kg)",
        descriptionEn: "1/3 Urea (40kg)"
      }
    ],
    soilRequirement: "Clay Loam or Alluvial soil with good water retention. (चिकनी दोमट या जलोढ़ मिट्टी)",
    soilRequirementEn: "Clay Loam or Alluvial soil with good water retention.",
    nutrientProfile: {
      nitrogen: "Medium to High",
      phosphorus: "Medium",
      potassium: "Medium",
      ph: "6.0 - 7.5"
    },
    irrigation: "High",
    irrigationEn: "High",
    irrigationSchedule: [
      "Transplant के तुरंत बाद",
      "Tillering stage (20-30 दिन)",
      "Flowering stage (60-70 दिन)",
      "Grain filling stage"
    ],
    irrigationScheduleEn: [
      "Immediately after transplant",
      "Tillering stage (20-30 days)",
      "Flowering stage (60-70 days)",
      "Grain filling stage"
    ],
    duration: "120 - 150 Days",
    durationEn: "120 - 150 Days",
    cost: "₹12,000 - ₹18,000 per acre",
    yield: "20 - 25 Quintal per acre",
    yieldEn: "20 - 25 Quintal per acre",
    profit: "₹20,000 - ₹30,000 per acre",
    hindiGuide: "धान की रोपाई से पहले खेत को अच्छी तरह से तैयार करें। धनबाद के लिए सहभागी किस्म और नियमित सिंचाई बहुत जरूरी है।",
    englishGuide: "Prepare the field thoroughly before transplanting paddy. Sahbhagi variety is recommended for Jharkhand, and regular irrigation is essential.",
    pestsAndDiseases: [
      {
        name: "Stem Borer (तना छेदक)",
        nameEn: "Stem Borer",
        description: "पत्तियों का पीला पड़ना और मध्य भाग का सूखना (Dead heart)।",
        descriptionEn: "Yellowing of leaves and drying of central shoot (Dead Heart).",
        treatment: "कार्बोफ्यूरान 3G (Carbofuran) का छिड़काव 10kg प्रति एकड़।",
        treatmentEn: "Apply Carbofuran 3G @ 10kg per acre."
      },
      {
        name: "Blast Disease (ब्लास्ट रोग)",
        nameEn: "Blast Disease",
        description: "पत्तियों पर आंख के आकार के धब्बे।",
        descriptionEn: "Eye-shaped spots on leaves.",
        treatment: "ट्राईसाइक्लाज़ोल (Tricyclazole) @ 0.6g/लीटर पानी का छिड़काव।",
        treatmentEn: "Spray Tricyclazole @ 0.6g per liter of water."
      }
    ],
    sowingTime: "June - July",
    sowingTimeEn: "June - July",
    harvestTime: "October - November",
    harvestTimeEn: "October - November",
    waterRequirement: "High",
    waterRequirementEn: "High",
    pricePerQuintal: "₹1,800 - ₹2,200"
  },
  "Maize (मक्का)": {
    name: "Maize (मक्का)",
    nameEn: "Maize (Corn)",
    season: "Kharif / Rabi",
    seasonEn: "Kharif / Rabi",
    variety: "Shakti-1, HQPM-1",
    seedRate: "8-10 kg per acre",
    seedRateEn: "8-10 kg per acre",
    fertilizer: {
      urea: "90 kg",
      dap: "45 kg",
      potash: "20 kg"
    },
    fertilizerSchedule: [
      { 
        stage: "Basal Dose", 
        stageEn: "Basal Dose",
        description: "Full DAP + Full Potash + 1/4 Urea",
        descriptionEn: "Full DAP + Full Potash + 1/4 Urea"
      },
      { 
        stage: "Knee High (30-35 दिन)", 
        stageEn: "Knee High (30-35 days)",
        description: "2/4 Urea",
        descriptionEn: "2/4 Urea"
      },
      { 
        stage: "Tasseling (50-60 दिन)", 
        stageEn: "Tasseling (50-60 days)",
        description: "1/4 Urea",
        descriptionEn: "1/4 Urea"
      }
    ],
    soilRequirement: "Well-drained sandy loam to loamy soil. (जल निकासी वाली दोमट मिट्टी)",
    soilRequirementEn: "Well-drained sandy loam to loamy soil.",
    nutrientProfile: {
      nitrogen: "High",
      phosphorus: "Medium",
      potassium: "Medium",
      ph: "5.5 - 7.0"
    },
    irrigation: "Medium",
    irrigationEn: "Medium",
    irrigationSchedule: [
      "Germination के बाद",
      "Knee-high stage",
      "Flowering stage"
    ],
    irrigationScheduleEn: [
      "After germination",
      "Knee-high stage",
      "Flowering stage"
    ],
    duration: "90 - 110 Days",
    durationEn: "90 - 110 Days",
    cost: "₹10,000 - ₹14,000 per acre",
    yield: "15 - 20 Quintal per acre",
    yieldEn: "15 - 20 Quintal per acre",
    profit: "₹12,000 - ₹20,000 per acre",
    hindiGuide: "मकई के लिए सही जल निकासी (drainage) सुनिश्चित करें। फूल आने के समय सिंचाई महत्वपूर्ण है।",
    englishGuide: "Ensure proper drainage for maize. Irrigation is critical during the flowering stage.",
    sowingTime: "June-July / October",
    sowingTimeEn: "June-July / October",
    harvestTime: "September / January",
    harvestTimeEn: "September / January",
    waterRequirement: "Medium",
    waterRequirementEn: "Medium",
    pricePerQuintal: "₹1,600 - ₹1,900"
  },
  "Wheat (गेहूं)": {
    name: "Wheat (गेहूं)",
    nameEn: "Wheat",
    season: "Rabi",
    seasonEn: "Rabi (Winter)",
    variety: "HUW-234, PBW-343",
    seedRate: "45 kg per acre",
    seedRateEn: "45 kg per acre",
    fertilizer: {
      urea: "100 kg",
      dap: "50 kg",
      potash: "30 kg"
    },
    fertilizerSchedule: [
      { 
        stage: "Sowing (बुवाई)", 
        stageEn: "Sowing",
        description: "Full DAP + Full Potash + 1/2 Urea",
        descriptionEn: "Full DAP + Full Potash + 1/2 Urea"
      },
      { 
        stage: "First Irrigation (21 दिन)", 
        stageEn: "First Irrigation (21 days)",
        description: "1/4 Urea",
        descriptionEn: "1/4 Urea"
      },
      { 
        stage: "Second Irrigation (40-45 दिन)", 
        stageEn: "Second Irrigation (40-45 days)",
        description: "1/4 Urea",
        descriptionEn: "1/4 Urea"
      }
    ],
    soilRequirement: "Well-drained fertile loamy soil. (अच्छी जल निकासी वाली उपजाऊ दोमट मिट्टी)",
    soilRequirementEn: "Well-drained fertile loamy soil.",
    nutrientProfile: {
      nitrogen: "Medium",
      phosphorus: "High",
      potassium: "Medium",
      ph: "6.0 - 7.5"
    },
    irrigation: "Medium",
    irrigationEn: "Medium",
    irrigationSchedule: [
      "Crown root stage (20 दिन)",
      "Tillering stage",
      "Flowering stage",
      "Grain filling"
    ],
    irrigationScheduleEn: [
      "Crown root stage (20 days)",
      "Tillering stage",
      "Flowering stage",
      "Grain filling"
    ],
    duration: "110 - 130 Days",
    durationEn: "110 - 130 Days",
    cost: "₹12,000 - ₹16,000 per acre",
    yield: "18 - 22 Quintal per acre",
    yieldEn: "18 - 22 Quintal per acre",
    profit: "₹15,000 - ₹25,000 per acre",
    hindiGuide: "गेहूं की पहली सिंचाई चंदेरी जड़ (Crown Root) निकलने की अवस्था में ही करें।",
    englishGuide: "Perform the first irrigation of wheat when Crown Roots appear (around 21 days).",
    sowingTime: "November - December",
    sowingTimeEn: "November - December",
    harvestTime: "March - April",
    harvestTimeEn: "March - April",
    waterRequirement: "Medium",
    waterRequirementEn: "Medium",
    pricePerQuintal: "₹2,000 - ₹2,400"
  },
  "Tomato (टमाटर)": {
    name: "Tomato (टमाटर)",
    nameEn: "Tomato",
    season: "All season",
    seasonEn: "All season",
    variety: "Pusa Ruby, Hybrid Abhilash",
    seedRate: "125 grams per acre",
    seedRateEn: "125 grams per acre",
    fertilizer: {
      urea: "80 kg",
      dap: "50 kg",
      potash: "40 kg",
      organic: "Compost recommended"
    },
    fertilizerSchedule: [
      { 
        stage: "Land Prep", 
        stageEn: "Land Prep",
        description: "10-15 Tons Compost",
        descriptionEn: "10-15 Tons Compost"
      },
      { 
        stage: "Basal", 
        stageEn: "Basal",
        description: "Full DAP + Full Potash + 1/3 Urea",
        descriptionEn: "Full DAP + Full Potash + 1/3 Urea"
      },
      { 
        stage: "30 Days after planting", 
        stageEn: "30 Days after planting",
        description: "1/3 Urea", 
        descriptionEn: "1/3 Urea"
      },
      { 
        stage: "60 Days after planting", 
        stageEn: "60 Days after planting",
        description: "1/3 Urea",
        descriptionEn: "1/3 Urea"
      }
    ],
    soilRequirement: "Deep, well-drained loamy soil rich in organic matter. (जैविक पदार्थों से भरपूर दोमट मिट्टी)",
    soilRequirementEn: "Deep, well-drained loamy soil rich in organic matter.",
    nutrientProfile: {
      nitrogen: "High",
      phosphorus: "High",
      potassium: "Excessive Requirement",
      ph: "6.0 - 7.0"
    },
    irrigation: "Medium-High",
    irrigationEn: "Medium-High",
    irrigationSchedule: [
      "हर 5-7 दिन में सिंचाई",
      "फूल और फल लगने के समय नियमित सिंचाई"
    ],
    irrigationScheduleEn: [
      "Irrigate every 5-7 days",
      "Regular irrigation during flowering and fruiting"
    ],
    duration: "70 - 90 Days",
    durationEn: "70 - 90 Days",
    cost: "₹20,000 - ₹40,000 per acre",
    yield: "80 - 120 Quintal per acre",
    yieldEn: "80 - 120 Quintal per acre",
    profit: "₹30,000 - ₹80,000 per acre",
    hindiGuide: "टमाटर की फसल में मल्चिंग का उपयोग करें ताकि नमी बनी रहे और खरपतवार कम हो।",
    englishGuide: "Use mulching in tomato crops to retain moisture and reduce weeds.",
    sowingTime: "Oct - Nov (Best)",
    sowingTimeEn: "Oct - Nov (Best)",
    harvestTime: "2-3 months after planting",
    harvestTimeEn: "2-3 months after planting",
    waterRequirement: "Medium-High",
    waterRequirementEn: "Medium-High",
    pricePerQuintal: "₹800 - ₹2,000"
  },
  "Potato (आलू)": {
    name: "Potato (आलू)",
    nameEn: "Potato",
    season: "Rabi (Winter)",
    seasonEn: "Rabi (Winter)",
    variety: "Kufri Ashoka, Kufri Jyoti, Kufri Pukhraj",
    seedRate: "10-12 Quintal tubers per acre",
    seedRateEn: "10-12 Quintal tubers per acre",
    fertilizer: {
      urea: "120 kg",
      dap: "60 kg",
      potash: "80 kg"
    },
    fertilizerSchedule: [
      { 
        stage: "Basal Dose", 
        stageEn: "Basal Dose",
        description: "Full DAP + Full Potash + 1/2 Urea",
        descriptionEn: "Full DAP + Full Potash + 1/2 Urea"
      },
      { 
        stage: "Earthing Up (30-35 दिन)", 
        stageEn: "Earthing Up (30-35 days)",
        description: "1/2 Urea",
        descriptionEn: "1/2 Urea"
      }
    ],
    soilRequirement: "Well-drained light loamy or sandy loam soil. (हल्की दोमट या रेतीली दोमट मिट्टी)",
    soilRequirementEn: "Well-drained light loamy or sandy loam soil.",
    nutrientProfile: {
      nitrogen: "Very High",
      phosphorus: "Medium",
      potassium: "Very High",
      ph: "5.0 - 6.5"
    },
    irrigation: "7-10 days intervals",
    irrigationEn: "7-10 days intervals",
    duration: "90 - 110 Days",
    durationEn: "90 - 110 Days",
    cost: "₹30,000 - ₹40,000 per acre",
    yield: "80 - 120 Quintal per acre",
    yieldEn: "80 - 120 Quintal per acre",
    profit: "₹40,000 - ₹80,000 per acre",
    hindiGuide: "आलू के लिए मिट्टी भुरभुरी होनी चाहिए। मिट्टी चढ़ाते समय खाद का दूसरा भाग दें।",
    englishGuide: "Soil should be loose for potatoes. Provide the second part of fertilizer while earthing up.",
    pricePerQuintal: "₹1,000 - ₹1,400"
  }
};
