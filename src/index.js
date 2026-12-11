import PlotlyChart from './PlotlyChart.vue';

export { PlotlyChart };

export default {
  install(app) {
    app.component('PlotlyChart', PlotlyChart);
  },
};