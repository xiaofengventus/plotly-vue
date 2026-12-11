<template>
  <div class="playground">
    <header class="toolbar">
      <h2>Vue-Plotly 组件本地调试台</h2>
      <div class="controls">
        <button @click="currentChart = mockLineChart">切换折线图</button>
        <button @click="currentChart = mockBarChart">切换柱状图</button>
        <button @click="boxWidth = boxWidth === '100%' ? '60%' : '100%'">
          测试容器缩放 ({{ boxWidth }})
        </button>
      </div>
    </header>

    <!-- 测试自适应宽高的图表容器 -->
    <div class="chart-wrapper" :style="{ width: boxWidth }">
      <PlotlyChart
        :source="currentChart"
        @click="onChartEvent('click', $event)"
        @selected="onChartEvent('selected', $event)"
      />
    </div>

    <!-- 实时查看事件透传结果 -->
    <div class="event-log">
      <strong>最近触发的交互事件：</strong>
      <pre>{{ lastEventLog }}</pre>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { PlotlyChart } from './index.js';

// 模拟 Python 导出的 JSON 结构 1
const mockLineChart = {
  data: [
    {
      x: ['周一', '周二', '周三', '周四', '周五'],
      y: [120, 200, 150, 280, 310],
      type: 'scatter',
      mode: 'lines+markers',
      name: '访问量',
    },
  ],
  layout: {
    title: { text: '模拟 Python 导出折线图' },
    autosize: true,
  },
};

// 模拟 Python 导出的 JSON 结构 2
const mockBarChart = {
  data: [
    {
      x: ['算法 A', '算法 B', '算法 C'],
      y: [88.5, 92.3, 95.1],
      type: 'bar',
      marker: { color: ['#3b82f6', '#10b981', '#f59e0b'] },
    },
  ],
  layout: {
    title: { text: '模拟 Python 导出柱状图' },
    autosize: true,
  },
};

const currentChart = ref(mockLineChart);
const boxWidth = ref('100%');
const lastEventLog = ref('点击或框选图表中的数据点以测试事件透传...');

const onChartEvent = (eventName, payload) => {
  const points = payload?.points?.map((p) => ({
    x: p.x,
    y: p.y,
    curveNumber: p.curveNumber,
  }));
  lastEventLog.value = JSON.stringify({ event: eventName, points }, null, 2);
};
</script>

<style scoped>
.playground {
  max-width: 1000px;
  margin: 24px auto;
  padding: 0 16px;
  font-family: system-ui, -apple-system, sans-serif;
}
.toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}
.controls {
  display: flex;
  gap: 8px;
}
button {
  padding: 6px 12px;
  cursor: pointer;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  background: #fff;
}
button:hover {
  background: #f3f4f6;
}
.chart-wrapper {
  height: 420px;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  padding: 12px;
  transition: width 0.3s ease;
  box-sizing: border-box;
}
.event-log {
  margin-top: 16px;
  padding: 12px;
  background: #f8fafc;
  border-radius: 8px;
  font-size: 13px;
}
pre {
  margin: 8px 0 0;
  color: #334155;
}
</style>