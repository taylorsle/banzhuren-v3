// studentGraph.js — 学生关系网络图算法工具
// 基于 WEAVE_MATRIX 提供连通分量、最短路径、中心性等图算法
// 矩阵结构：{ 1: [0,0,...], 2: [0,...], ... }，取值 0/0.10/0.25

/**
 * 获取邻接表（只包含权重>0的边）
 * @param {Object} matrix - WEAVE_MATRIX
 * @param {number} [threshold=0] - 边权重阈值，>=threshold 才算连接
 * @returns {Object<number, number[]>} 邻接表
 */
export function getAdjacencyList(matrix, threshold = 0) {
  const adj = {};
  const ids = Object.keys(matrix).map(Number);
  ids.forEach((id) => {
    adj[id] = [];
    const row = matrix[id] || [];
    ids.forEach((otherId) => {
      const idx = otherId - 1; // 矩阵索引 = id-1
      if (id !== otherId && row[idx] > threshold) {
        adj[id].push(otherId);
      }
    });
  });
  return adj;
}

/**
 * 查找所有连通分量（小团体）
 * 用 BFS/DFS 找出互相可达的学生群组
 * @param {Object} matrix - WEAVE_MATRIX
 * @param {number} [threshold=0] - 边权重阈值
 * @returns {number[][]} 连通分量数组，每个分量是学生id数组
 */
export function getConnectedComponents(matrix, threshold = 0) {
  const adj = getAdjacencyList(matrix, threshold);
  const visited = new Set();
  const components = [];

  Object.keys(adj).forEach((startId) => {
    const id = Number(startId);
    if (visited.has(id)) return;

    // BFS
    const component = [];
    const queue = [id];
    visited.add(id);
    while (queue.length > 0) {
      const node = queue.shift();
      component.push(node);
      adj[node].forEach((neighbor) => {
        if (!visited.has(neighbor)) {
          visited.add(neighbor);
          queue.push(neighbor);
        }
      });
    }
    components.push(component.sort((a, b) => a - b));
  });

  // 按分量大小降序排列
  return components.sort((a, b) => b.length - a.length);
}

/**
 * BFS 最短路径（社交距离）
 * @param {Object} matrix - WEAVE_MATRIX
 * @param {number} from - 起始学生id
 * @param {number} to - 目标学生id
 * @param {number} [threshold=0] - 边权重阈值
 * @returns {number[]|null} 路径数组（含起止），不可达返回null
 */
export function getShortestPath(matrix, from, to, threshold = 0) {
  if (from === to) return [from];
  const adj = getAdjacencyList(matrix, threshold);
  const visited = new Set([from]);
  const queue = [{ id: from, path: [from] }];

  while (queue.length > 0) {
    const { id, path } = queue.shift();
    for (const neighbor of adj[id]) {
      if (visited.has(neighbor)) continue;
      const newPath = [...path, neighbor];
      if (neighbor === to) return newPath;
      visited.add(neighbor);
      queue.push({ id: neighbor, path: newPath });
    }
  }
  return null; // 不可达
}

/**
 * 社交距离（最短路径长度）
 * @returns {number} 距离（1=直接相连，2=朋友的朋友），不可达返回Infinity
 */
export function getSocialDistance(matrix, from, to, threshold = 0) {
  const path = getShortestPath(matrix, from, to, threshold);
  return path ? path.length - 1 : Infinity;
}

/**
 * 加权度中心性（谁是社交枢纽）
 * 度中心性 = 该学生所有边的权重之和
 * @param {Object} matrix
 * @returns {Object<number, number>} 学生id → 中心性分数
 */
export function getDegreeCentrality(matrix) {
  const centrality = {};
  const ids = Object.keys(matrix).map(Number);
  ids.forEach((id) => {
    const row = matrix[id] || [];
    let sum = 0;
    ids.forEach((otherId) => {
      if (id !== otherId) sum += row[otherId - 1] || 0;
    });
    centrality[id] = Math.round(sum * 100) / 100;
  });
  return centrality;
}

/**
 * 获取某个学生所在的小团体（连通分量）
 * @param {Object} matrix
 * @param {number} studentId
 * @returns {number[]} 同一小团体的所有学生id（含自己）
 */
export function getCluster(matrix, studentId, threshold = 0) {
  const components = getConnectedComponents(matrix, threshold);
  return components.find((comp) => comp.includes(studentId)) || [studentId];
}

/**
 * 获取某个学生的直接关系人（一度人脉）
 * @param {Object} matrix
 * @param {number} studentId
 * @param {number} [threshold=0]
 * @returns {number[]} 直接相连的学生id数组
 */
export function getDirectConnections(matrix, studentId, threshold = 0) {
  const adj = getAdjacencyList(matrix, threshold);
  return adj[studentId] || [];
}

/**
 * 获取某个学生的间接关系人（二度人脉，朋友的朋友）
 * @param {Object} matrix
 * @param {number} studentId
 * @returns {number[]} 二度人脉id数组（不含自己和一度人脉）
 */
export function getIndirectConnections(matrix, studentId, threshold = 0) {
  const adj = getAdjacencyList(matrix, threshold);
  const direct = new Set(adj[studentId] || []);
  const indirect = new Set();
  direct.forEach((friend) => {
    (adj[friend] || []).forEach((friendOfFriend) => {
      if (friendOfFriend !== studentId && !direct.has(friendOfFriend)) {
        indirect.add(friendOfFriend);
      }
    });
  });
  return [...indirect];
}

/**
 * 找出小团体之间的"桥"学生（连接不同连通分量的人）
 * 如果降低threshold后某学生连接了多个分量，他就是关键桥梁
 * @param {Object} matrix
 * @returns {Object[]} 桥梁学生信息 {id, connects: [分量1, 分量2]}
 */
export function getBridgeStudents(matrix) {
  // 强关系下的连通分量
  const strongComponents = getConnectedComponents(matrix, 0.1);
  if (strongComponents.length <= 1) return [];

  // 弱关系下的连通分量
  const weakComponents = getConnectedComponents(matrix, 0);

  // 找出在弱关系图中连接了多个强分量的学生
  const bridges = [];
  const ids = Object.keys(matrix).map(Number);
  ids.forEach((id) => {
    const connectedStrong = new Set();
    const adj = getAdjacencyList(matrix, 0);
    [id, ...adj[id]].forEach((node) => {
      const comp = strongComponents.find((c) => c.includes(node));
      if (comp) connectedStrong.add(comp[0]); // 用分量第一个id标识分量
    });
    if (connectedStrong.size > 1) {
      bridges.push({
        id,
        connects: [...connectedStrong],
      });
    }
  });
  return bridges;
}
