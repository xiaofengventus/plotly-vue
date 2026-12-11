<template>
  <div ref="plotRef" class="vue-plotly-container"></div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount, watch } from 'vue';
import Plotly from 'plotly.js-dist-min';

const props = defineProps({
  // 接收 Python 导出的 JSON 对象
  source: {
    type: Object,
    required: true,
  },
  // 允许前端覆盖默认交互配置
  config: {
    type: Object,
    default: () => ({}),
  },
});

// 将 Plotly 底层交互事件暴露给 Vue 父组件
const emit = defineEmits(['click', 'selected', 'hover', 'relayout']);

const plotRef = ref(null);
let resizeObserver = null;

const defaultConfig = {
  responsive: true,
  displaylogo: false,
  modeBarButtonsToRemove: ['sendDataToCloud'],
};

const renderChart = async () => {
  if (!plotRef.value || !props.source) return;

  const mergedConfig = { ...defaultConfig, ...props.config };
  await Plotly.react(
    plotRef.value,
    props.source.data || [],
    props.source.layout || {},
    mergedConfig
  );

  bindEvents();
};

const bindEvents = () => {
  const el = plotRef.value;
  if (!el || el.__plotlyEventsBound) return;

  el.on('plotly_click', (data) => emit('click', data));
  el.on('plotly_selected', (data) => emit('selected', data));
  el.on('plotly_hover', (data) => emit('hover', data));
  el.on('plotly_relayout', (data) => emit('relayout', data));
  el.__plotlyEventsBound = true;
};

onMounted(() => {
  renderChart();

  // 监听父容器宽高变化，自动重绘（解决侧边栏折叠、Tab切换导致的变形问题）
  resizeObserver = new ResizeObserver(() => {
    if (plotRef.value) {
      Plotly.Plots.resize(plotRef.value);
    }
  });
  if (plotRef.value) {
    resizeObserver.observe(plotRef.value);
  }
});

// 支持动态切换不同的静态 JSON 文件
watch(() => props.source, renderChart, { deep: true });

onBeforeUnmount(() => {
  if (resizeObserver) {
    resizeObserver.disconnect();
  }
  if (plotRef.value) {
    // 销毁 WebGL 上下文与 DOM 事件，防止单页应用内存泄漏
    Plotly.purge(plotRef.value);
  }
});
</script>

<style scoped>
.vue-plotly-container {
  width: 100%;
  height: 100%;
  min-height: 320px;
}
</style>