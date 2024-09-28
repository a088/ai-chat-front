<script>
import * as echarts from 'echarts'
import {importFile,getList} from '@/apis/home'
export default {
  data() {
    return {
      xzList: [
      ],
      option: {
        title: {
          text: '2023 vs 2024 Sales Comparison'
        },
        tooltip: {
          trigger: 'axis',
          axisPointer: {
            type: 'shadow'
          }
        },
        legend: {
          data: ['携转业务总量', '携转业务接口成功率(单位: %)']
        },
        grid: {
          left: '3%',
          right: '4%',
          bottom: '3%',
          containLabel: true
        },
        yAxis: [{
          // 第一个 y 轴，用于携转业务总量
          name: '携转业务总量',
          min: 0,
          max: 100000,
          position: 'left',
        },
          {
            // 第二个 y 轴，用于携转业务接口成功率
            name: '携转业务接口成功率(单位: %)',
            min: 0,
            max: 100,
            position: 'right',
            axisLabel: {
              formatter: '{value} %'
            }
          }],
        xAxis: {
          type: 'category',
          data: []
        },
        series: [
          {
            name: '携转业务总量',
            type: 'bar',
            data: [],
            yAxisIndex: 0,
            label: {
              show: true,
              position: 'insideRight',
            },
            offset: [0, 0]
          },
          {
            name: '携转业务接口成功率(单位: %)',
            type: 'bar',
            data: [],
            barCategoryGap: '40%', // 控制柱子之间的间隙
            yAxisIndex: 1,
            label: {
              show: true,
              position: 'insideRight',
            },
            offset: [0, 0]
          }
        ]
      }
    }
  },
  created() {
    this.initList();
  },
  // mounted() {
  //   var echart = echarts.init(document.getElementById('xiezhuan'));
  //   echart.setOption(this.option);
  // },
  methods: {
    handleRemove(file, fileList) {
      console.log(file, fileList);
    },
    uploadHttpRequest(file){
      console.log(file.file)
      importFile(file.file).then(res=>{
        if(res.code==200){
          this.initList();
        }
      })
    },
    initList(){
      getList().then(res=>{
        this.xzList = res.data
        const list = this.xzList;
        this.option.xAxis.data = []
        this.option.series[0].data = []
        this.option.series[1].data = []
        list.forEach(item=>{
          this.option.xAxis.data.push(item.dataDate);
          this.option.series[0].data.push(item.businessCount)
          this.option.series[1].data.push(parseFloat(item.successRate))
        })
        var echart = echarts.init(document.getElementById('xiezhuan'));
        echart.setOption(this.option);
      });
    },
    handlePreview(file) {
      console.log(file);
    },
    handleExceed(files, fileList) {
      this.$message.warning(`当前限制选择 3 个文件，本次选择了 ${files.length} 个文件，共选择了 ${files.length + fileList.length} 个文件`);
    },
    beforeRemove(file) {
      return this.$confirm(`确定移除 ${file.name}？`);
    }
  }
}
</script>

<template>
  <div>
    <div style="margin-bottom: 30px">
      <el-upload
          class="upload"
          action="string"
          :on-preview="handlePreview"
          :on-remove="handleRemove"
          :http-request="uploadHttpRequest"
          :before-remove="beforeRemove"
          :on-exceed="handleExceed"
         >
        <el-button size="small" type="primary">点击上传</el-button>
        <div slot="tip" class="el-upload__tip">只能上传jpg/png文件，且不超过500kb</div>
      </el-upload>
    </div>
    <div id="xiezhuan" style="height:550px;width: 100%">

    </div>
  </div>

</template>

<style scoped>

</style>
