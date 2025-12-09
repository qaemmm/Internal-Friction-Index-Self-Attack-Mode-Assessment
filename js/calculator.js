// 核心算法模块

/**
 * 处理反向题的计分
 * @param {number} questionId - 题目ID
 * @param {number} rawScore - 原始分数 (1-5)
 * @returns {number} 处理后的分数
 */
function processReverseScore(questionId, rawScore) {
  const reverseQuestions = [5, 6, 11, 12, 17, 18, 23, 24];
  
  if (reverseQuestions.includes(questionId)) {
    return 6 - rawScore;
  }
  
  return rawScore;
}

/**
 * 计算各维度得分
 * @param {Object} answers - 用户答案对象 {questionId: score}
 * @returns {Object} 维度得分 {R, S, P, A, Total}
 */
function calculateDimensionScores(answers) {
  const dimensions = {
    R: [1, 2, 3, 4, 5, 6],
    S: [7, 8, 9, 10, 11, 12],
    P: [13, 14, 15, 16, 17, 18],
    A: [19, 20, 21, 22, 23, 24]
  };
  
  const scores = {};
  
  // 计算每个维度的平均分
  for (const [dim, questionIds] of Object.entries(dimensions)) {
    let sum = 0;
    
    questionIds.forEach(qId => {
      const rawScore = answers[qId];
      const processedScore = processReverseScore(qId, rawScore);
      sum += processedScore;
    });
    
    scores[dim] = Number((sum / 6).toFixed(2));
  }
  
  // 计算总分
  scores.Total = Number(((scores.R + scores.S + scores.P + scores.A) / 4).toFixed(2));
  
  return scores;
}

/**
 * 判定分数等级
 * @param {number} score - 分数 (1-5)
 * @returns {string} 等级 'low', 'medium', 'high'
 */
function getLevel(score) {
  if (score <= 2.4) return 'low';
  if (score <= 3.3) return 'medium';
  return 'high';
}

/**
 * 判定各维度等级
 * @param {Object} scores - 维度得分对象
 * @returns {Object} 维度等级对象
 */
function getDimensionLevels(scores) {
  return {
    R: getLevel(scores.R),
    S: getLevel(scores.S),
    P: getLevel(scores.P),
    A: getLevel(scores.A),
    Total: getLevel(scores.Total)
  };
}

/**
 * 判定人格类型
 * @param {Object} levels - 各维度等级
 * @returns {string} 人格类型标识符
 */
function determinePersonaType(levels) {
  // 优先级顺序匹配
  if (levels.R === 'high' && levels.S === 'high') {
    return 'type1'; // 情绪反刍 & 自责型内耗
  }
  
  if (levels.P === 'high' && levels.A === 'high') {
    return 'type2'; // 完美主义 & 拖延型内耗
  }
  
  if (levels.R === 'high' && levels.A !== 'high') {
    return 'type3'; // 思考型内耗
  }
  
  if (levels.A === 'high' && levels.R !== 'high') {
    return 'type4'; // 行动瘫痪型内耗
  }
  
  if (levels.Total === 'high') {
    return 'type5'; // 高压混合型内耗
  }
  
  if (levels.Total === 'low') {
    return 'type6'; // 低内耗 & 自洽型
  }
  
  return 'default'; // 中等程度内耗
}

/**
 * 完整计算测评结果
 * @param {Object} answers - 用户答案
 * @returns {Object} 完整的测评结果
 */
function calculateResult(answers) {
  const scores = calculateDimensionScores(answers);
  const levels = getDimensionLevels(scores);
  const personaType = determinePersonaType(levels);
  
  return {
    scores,
    levels,
    personaType
  };
}

// 导出函数
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    processReverseScore,
    calculateDimensionScores,
    getLevel,
    getDimensionLevels,
    determinePersonaType,
    calculateResult
  };
}
