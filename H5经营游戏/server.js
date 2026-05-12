const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');
const fs = require('fs');
const https = require('https');
const http = require('http');

/* AI生成代码开始 - 环境变量加载与多路径回退机制 */
var envPath = path.join(__dirname, '.env');
var envLoaded = false;
if (fs.existsSync(envPath)) {
  var result = dotenv.config({ path: envPath });
  if (result.error) {
    console.error('[启动] .env 加载失败:', result.error.message);
  } else {
    envLoaded = true;
    console.log('[启动] .env 已从', envPath, '加载');
  }
} else {
  console.warn('[启动] .env 不存在于', envPath);
}
var fallbackPaths = [
  path.join(__dirname, '..', '.env'),
  path.resolve(process.cwd(), '.env'),
  '/etc/app/.env'
];
for (var i = 0; i < fallbackPaths.length; i++) {
  if (!process.env.ARK_API_KEY && fs.existsSync(fallbackPaths[i])) {
    dotenv.config({ path: fallbackPaths[i] });
    console.log('[启动] 从备用路径加载 .env:', fallbackPaths[i]);
    break;
  }
}
/* AI生成代码结束 */

var ARK_API_KEY_RAW = process.env.ARK_API_KEY || '';
var ARK_API_KEY = ARK_API_KEY_RAW.trim().replace(/\r/g, '');
var COZE_API_TOKEN = (process.env.COZE_API_TOKEN || '').trim().replace(/\r/g, '');
var COZE_PROJECT_ID = (process.env.COZE_PROJECT_ID || '').trim().replace(/\r/g, '');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.static(path.join(__dirname, '.'), { index: 'index.html' }));

app.get('/api/coze-config', (req, res) => {
  res.json({
    token: COZE_API_TOKEN,
    projectId: COZE_PROJECT_ID
  });
});

app.get('/api/env-status', (req, res) => {
  res.json({
    envLoaded: envLoaded,
    envPath: envPath,
    envExists: fs.existsSync(envPath),
    arkKeySet: !!ARK_API_KEY,
    arkKeyLength: ARK_API_KEY.length,
    arkKeyPreview: ARK_API_KEY ? ARK_API_KEY.substring(0, 8) + '...' : '(空)',
    arkKeyStartsWithBearer: ARK_API_KEY.startsWith('Bearer ') ? 'YES (会重复)' : 'NO',
    cozeTokenSet: !!COZE_API_TOKEN,
    cozeTokenPreview: COZE_API_TOKEN ? COZE_API_TOKEN.substring(0, 8) + '...' : '(空)',
    cwd: process.cwd(),
    __dirname: __dirname,
    nodeVersion: process.version,
    platform: process.platform,
    arch: process.arch
  });
});

/* AI生成代码开始 - AI API连通性测试接口 */
app.get('/api/ai-test', async (req, res) => {
  var testResult = {
    timestamp: new Date().toISOString(),
    arkKeySet: !!ARK_API_KEY,
    arkKeyLength: ARK_API_KEY.length,
    steps: []
  };

  if (!ARK_API_KEY) {
    testResult.success = false;
    testResult.error = 'ARK_API_KEY 为空';
    return res.json(testResult);
  }

  testResult.steps.push({ step: '准备请求', status: 'ok', detail: 'key长度=' + ARK_API_KEY.length });

  try {
    var testBody = JSON.stringify({
      model: 'deepseek-v3-2-251201',
      input: [{ role: 'user', content: '请回复"测试成功"' }],
      instructions: '你是测试助手'
    });

    testResult.steps.push({ step: 'DNS解析', status: 'testing', detail: 'ark.cn-beijing.volces.com' });

    await new Promise(function(resolve, reject) {
      var reqObj = https.request('https://ark.cn-beijing.volces.com/api/v3/responses', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer ' + ARK_API_KEY,
          'Content-Length': Buffer.byteLength(testBody)
        },
        timeout: 15000
      }, function(resp) {
        var body = '';
        resp.on('data', function(chunk) { body += chunk; });
        resp.on('end', function() {
          testResult.steps.push({
            step: 'HTTP响应',
            status: resp.statusCode >= 200 && resp.statusCode < 300 ? 'ok' : 'error',
            detail: 'status=' + resp.statusCode + ', body长度=' + body.length
          });
          try {
            var json = JSON.parse(body);
            testResult.apiResponse = json;
            testResult.success = true;
            if (json.output && json.output[0] && json.output[0].content) {
              testResult.aiReply = json.output[0].content[0].text;
            }
          } catch(e) {
            testResult.rawBody = body.substring(0, 500);
          }
          resolve();
        });
      });
      reqObj.on('error', function(err) {
        testResult.steps.push({
          step: '网络请求失败',
          status: 'error',
          detail: err.message + ' code=' + (err.code || 'unknown')
        });
        testResult.networkError = { message: err.message, code: err.code };
        testResult.success = false;
        resolve();
      });
      reqObj.on('timeout', function() {
        reqObj.destroy();
        testResult.steps.push({
          step: '网络超时',
          status: 'error',
          detail: '15秒内未收到响应'
        });
        testResult.networkError = { message: 'timeout', code: 'TIMEOUT' };
        testResult.success = false;
        resolve();
      });
      reqObj.write(testBody);
      reqObj.end();
    });

  } catch(e) {
    testResult.steps.push({ step: '异常', status: 'error', detail: e.message });
    testResult.success = false;
    testResult.exception = e.message;
  }

  res.json(testResult);
});
/* AI生成代码结束 */

/* AI生成代码开始 - AI智能点评核心接口（调用火山引擎Ark API） */
app.post('/api/ai-comment', async (req, res) => {
  var requestId = Date.now().toString(36) + Math.random().toString(36).substr(2, 5);

  try {
    let systemPrompt = req.body.systemPrompt || '';
    let userContent = req.body.content || '';

    if (!userContent && req.body.input && req.body.input.length > 0) {
      userContent = req.body.input[0].content;
    }

    if (!userContent) {
      return res.status(400).json({ error: '缺少 content 参数', isFallback: false, _rid: requestId });
    }

    if (!systemPrompt) {
      systemPrompt = '你是一位专业的初中数学一次函数辅助教学点评师，请对学生在经营游戏中的表现进行专业点评。';
    }

    if (!ARK_API_KEY) {
      console.error('[' + requestId + '] [AI] ARK_API_KEY 为空! key="' + ARK_API_KEY_RAW + '" len=' + ARK_API_KEY_RAW.length + ' loaded=' + envLoaded + ' path=' + envPath);
      return res.status(503).json({
        error: 'SERVICE_UNAVAILABLE',
        message: 'AI服务未配置API密钥，请联系管理员设置 ARK_API_KEY 环境变量',
        isFallback: true,
        _rid: requestId,
        debug: { envLoaded: envLoaded, envPath: envPath, cwd: process.cwd(), rawKeyLen: ARK_API_KEY_RAW.length, cleanKeyLen: ARK_API_KEY.length }
      });
    }

    var requestBody = {
      model: 'deepseek-v3-2-251201',
      input: [
        { role: 'user', content: userContent }
      ],
      instructions: systemPrompt
    };

    console.log('[' + requestId + '] [AI] 开始请求Ark API, key前8位=' + ARK_API_KEY.substring(0, 8) + ', content长度=' + userContent.length);

    var axiosInstance;
    try {
      const axiosMod = require('axios');
      axiosInstance = axiosMod;
    } catch(axErr) {
      console.error('[' + requestId + '] [AI] axios模块加载失败:', axErr.message);
    }

    if (axiosInstance) {
      var response = await axiosInstance.post(
        'https://ark.cn-beijing.volces.com/api/v3/responses',
        requestBody,
        {
          headers: {
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + ARK_API_KEY
          },
          timeout: 60000
        }
      );

      console.log('[' + requestId + '] [AI] Ark API 成功! status=' + response.status);
      var respData = response.data;
      respData._isRealAI = true;
      respData._rid = requestId;
      return res.json(respData);
    }

    console.log('[' + requestId + '] [AI] 使用原生https模块发送请求');

    var requestBodyStr = JSON.stringify(requestBody);
    var apiResponse = await new Promise(function(resolve, reject) {
      var apiReq = https.request('https://ark.cn-beijing.volces.com/api/v3/responses', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer ' + ARK_API_KEY,
          'Content-Length': Buffer.byteLength(requestBodyStr)
        },
        timeout: 60000
      }, function(apiRes) {
        var body = '';
        apiRes.on('data', function(c) { body += c; });
        apiRes.on('end', function() {
          try { resolve({ status: apiRes.statusCode, data: JSON.parse(body) }); }
          catch(e) { resolve({ status: apiRes.statusCode, data: { rawBody: body } }); }
        });
      });
      apiReq.on('error', function(err) { reject({ type: 'network', message: err.message, code: err.code }); });
      apiReq.on('timeout', function() { apiReq.destroy(); reject({ type: 'timeout', message: '请求超时60秒' }); });
      apiReq.write(requestBodyStr);
      apiReq.end();
    });

    if (typeof apiResponse === 'object' && apiResponse.data) {
      console.log('[' + requestId + '] [AI] 原生https成功! status=' + apiResponse.status);
      apiResponse.data._isRealAI = true;
      apiResponse.data._rid = requestId;
      return res.json(apiResponse.data);
    }

    throw new Error('未知响应格式');

  } catch (error) {
    var errorInfo = {
      _rid: requestId,
      errorType: error.type || 'UNKNOWN',
      message: error.message,
      stack: (error.stack || '').split('\n').slice(0, 5).join('\n'),
      time: new Date().toISOString()
    };

    if (error.response) {
      errorInfo.httpStatus = error.response.status;
      errorInfo.apiErrorBody = typeof error.response.data === 'object' ? error.response.data : String(error.response.data).substring(0, 1000);
      console.error('[' + requestId + '] [AI] Ark API返回错误! status=' + error.response.status, JSON.stringify(errorInfo.apiErrorBody).substring(0, 300));
      return res.status(error.response.status || 500).json(Object.assign({ error: 'AI_API_ERROR', isFallback: true }, errorInfo));
    }

    console.error('[' + requestId + '] [AI] 请求异常! type=' + errorInfo.errorType + ' msg=' + error.message);
    console.error('[' + requestId + '] [AI] 完整堆栈:', error.stack || 'N/A');

    return res.status(500).json(Object.assign({ error: 'INTERNAL_ERROR', isFallback: true }, errorInfo));
  }
});
/* AI生成代码结束 */

app.listen(PORT, '0.0.0.0', function () {
  console.log('');
  console.log('========================================');
  console.log('  服务器已启动: http://0.0.0.0:' + PORT);
  console.log('========================================');
  console.log('[配置检查] ARK_API_KEY:   ' + (ARK_API_KEY ? ARK_API_KEY.substring(0, 8) + '... (len=' + ARK_API_KEY.length + ')' : '❌ 未设置'));
  console.log('[配置检查] COZE_API_TOKEN: ' + (COZE_API_TOKEN ? COZE_API_TOKEN.substring(0, 8) + '...' : '❌ 未设置'));
  console.log('[配置检查] 工作目录:       ' + process.cwd());
  console.log('[配置检查] 文件目录:       ' + __dirname);
  console.log('[配置检查] .env 加载:      ' + (envLoaded ? '✅ 成功' : '⚠️ 失败或不存在'));
  console.log('[调试端点]');
  console.log('  GET  /api/env-status  - 查看环境变量状态');
  console.log('  GET  /api/ai-test     - 测试AI API连通性');
  console.log('');
});
