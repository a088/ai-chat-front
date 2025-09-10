<template>
  <div>
    <div style="margin-bottom: 100px">
      <div
          v-for="(msg, index) in messages"
          :key="index"
      >
        <!-- 用户消息 -->
        <div class="user-contain" v-if="msg.role === 'user'">
          <div class="user-bubble" v-html="msg.answerContent"></div>
        </div>

        <!-- AI 消息 -->
        <div v-else>
          <div class="title-container">
            <i v-if="msg.isThink === '正在思考...'" class="el-icon-loading" style="margin-right: 6px;"></i>
            {{ msg.isThink === '正在思考...' ? `正在思考(${msg.counter}s)` :
              msg.isThink === '已完成深度思考' ? `已完成深度思考(用时${msg.counter}秒)` : '' }}
          </div>
          <div class="detail-container" v-html="msg.thinkContent"></div>
          <div class="markdown-container" v-html="msg.answerContent"></div>
        </div>
      </div>
    </div>
    <div style="position: fixed;bottom: 0px;left: 50% ; transform: translateX(-50%);max-width: 800px;width: 100%;display: flex;">
      <el-input @keyup.native.enter="fetchSSE"  v-model="prompt" placeholder="请输入内容" style="flex: 1; margin-right: 10px;"/>
      <el-button @click="fetchSSE" type="primary">发送</el-button>
    </div>
  </div>
</template>

<script>
import { marked } from "marked";

export default {
  data() {
    return {
      rawContent: "",        // 最终回答
      renderedContent: "",   // Markdown 渲染后的回答
      reasoning: "",         // 思考过程
      controller: null,
      prompt: "",
      isThink: "",
      counter: 0,
      timer: null,
      messages: [] // 保存所有对话
    };
  },
  methods: {
    parseMarkdown(raw) {
      return marked.parse(raw);
    },

    async fetchSSE() {
      if (this.prompt === ""){
        this.$message({
          message: "发送消息为空",
          type: "error",
        })
        return;
      }
      // 用户输入消息
      this.messages.push({
        role: "user",
        rawContent: this.prompt,
        answerContent: this.parseMarkdown(this.prompt),
      });
      this.controller = new AbortController();
      let url = "http://localhost:8085/api/ai/stream";
      const history = this.messages.map(
          item => ({
            role: item.role,
            content: item.rawContent,
          })
      )
      let data = { userId: 123, content: history, date: new Date()};
      this.prompt = "";
      try {
        const response = await fetch(url, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "text/event-stream",
          },
          body: JSON.stringify(data),
          signal: this.controller.signal,
        });

        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let buffer = "";
        const aiMsg = { role: "assistant", thinkContent: "", answerContent: "", thinkRaw: "",answerRaw: "",
          timer: null,
          counter: 0,
          rawContent: "",
          isThink: "正在思考..."};
        aiMsg.timer = setInterval(() => {
          aiMsg.counter++;
        }, 1000);
        this.messages.push(aiMsg);
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });

          let boundary = buffer.indexOf("\n\n");
          while (boundary !== -1) {
            const event = buffer.slice(0, boundary).trim();
            buffer = buffer.slice(boundary + 2); // 剩余内容继续留到下次
            this.parseSSEEvent(event,aiMsg);
            boundary = buffer.indexOf("\n\n");
          }
        }
      } catch (err) {
        if (err.name === "AbortError") {
          console.log("流已停止");
        } else {
          console.error("SSE报错", err);
        }
      }
    },

    parseSSEEvent(event, aiMsg) {
      const lines = event.split("\n");
      for (const line of lines) {
        if (line.startsWith("event:")) {
          continue;
        }

        if (line.startsWith("data:")) {
          const dataStr = line.slice(5).trim();

          if (dataStr === "[DONE]") {
            console.log("流式输出完成");
            return;
          }

          try {
            const dataObj = JSON.parse(dataStr);
            // 🔹处理 reasoning_content
            if (dataObj.choices[0].delta.reasoning_content) {
              aiMsg.thinkRaw += dataObj.choices[0].delta.reasoning_content;
              aiMsg.thinkContent = this.parseMarkdown(aiMsg.thinkRaw);
            }
            if (dataObj.choices && dataObj.choices[0]?.delta?.content) {
              aiMsg.isThink = "已完成深度思考";
              clearInterval(aiMsg.timer);  // 停止计时器
              aiMsg.answerRaw += dataObj.choices[0].delta.content;
              // this.renderedContent = this.parseMarkdown(this.rawContent);
              aiMsg.answerContent = this.parseMarkdown(aiMsg.answerRaw);
              aiMsg.rawContent = aiMsg.answerRaw;
            }
            this.$nextTick(() => {
              window.scrollTo({
                top: document.body.scrollHeight,
                behavior: 'smooth'  // 平滑滚动，可选
              });
            });
          } catch (err) {
            console.error("解析 SSE data 错误", err, "原始:", dataStr);
          }
        }
      }
    }

  },
};
</script>


<style>
.user-contain {
  max-width: 800px;
  margin: 0 auto;
  display: flex;
  justify-content: flex-end;  /* 靠右 */
}

.user-bubble {
  background: #409eff;
  color: white;
  padding: 6px 10px;           /* 上下内边距，让文字居中 */
  border-radius: 12px 12px 2px 12px;
  max-width: 60%;
  word-break: break-word;
  font-size: 14px;
  text-align: left;
  line-height: 1.4;            /* 控制行间距 */
  display: inline-block;        /* 让气泡宽度随内容自适应 */
}


.title-container {
  max-width: 800px;
  margin: 0 auto;
  text-align: left;
  font-size: 16px;
  color: lightslategrey;
}
.detail-container {
  max-width: 800px;
  margin: 0 auto;
  border-left: 2px solid #ccc;
  text-align: left;
  font-size: 15px;
  color: lightslategrey;
  padding-left: 10px;
}
.markdown-container {
  max-width: 800px;
  margin: 0 auto;
  text-align: left;
  font-size: 17px;
}
.markdown-container table {
  border-collapse: collapse; /* 合并边框 */
  width: 100%;
  margin: 16px 0;
  font-size: 14px;
}

.markdown-container th,
.markdown-container td {
  border: 1px solid #ccc;   /* 🔑 加边框 */
  padding: 8px 12px;
  text-align: left;
}

.markdown-container th {
  background-color: #f6f8fa; /* 表头加背景 */
  font-weight: bold;
}
.markdown-container pre {
  background-color: #282c34;  /* 深色背景 */
  color: #f8f8f2;
  padding: 12px;
  border-radius: 6px;
  overflow-x: auto; /* 代码太长可以横向滚动 */
}

.markdown-container code {
  font-family: Menlo, Monaco, Consolas, "Courier New", monospace;
  font-size: 14px;
}



</style>
