const express = require('express');
const bodyParser = require('body-parser');
const crypto = require('crypto');
const xml2js = require('xml2js');

const app = express();
const PORT = process.env.PORT || 3000;

// 配置（通过环境变量传入）
const WECHAT_TOKEN = process.env.WECHAT_TOKEN || 'your_wechat_token';

// 中间件
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.text({ type: 'text/xml' }));

// 日志中间件
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
  next();
});

// 健康检查接口
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'wechat-callback-handler',
    timestamp: new Date().toISOString()
  });
});

// 微信验证签名函数
function checkSignature(signature, timestamp, nonce, token) {
  const tmpArr = [token, timestamp, nonce].sort();
  const tmpStr = tmpArr.join('');
  const hash = crypto.createHash('sha1').update(tmpStr).digest('hex');
  return hash === signature;
}

// 微信回调接口 - GET用于验证服务器配置
app.get('/wechat', (req, res) => {
  const { signature, timestamp, nonce, echostr } = req.query;

  console.log('收到微信验证请求:', { signature, timestamp, nonce, echostr });

  if (checkSignature(signature, timestamp, nonce, WECHAT_TOKEN)) {
    console.log('✅ 签名验证成功');
    res.send(echostr);
  } else {
    console.log('❌ 签名验证失败');
    res.status(401).send('Invalid signature');
  }
});

// 微信回调接口 - POST用于接收消息
app.post('/wechat', async (req, res) => {
  const { signature, timestamp, nonce } = req.query;

  // 验证签名
  if (!checkSignature(signature, timestamp, nonce, WECHAT_TOKEN)) {
    console.log('❌ POST请求签名验证失败');
    return res.status(401).send('Invalid signature');
  }

  try {
    // 解析XML消息
    const parser = new xml2js.Parser({ explicitArray: false });
    const result = await parser.parseStringPromise(req.body);
    const message = result.xml;

    console.log('📩 收到微信消息:', JSON.stringify(message, null, 2));

    // TODO: 根据消息类型处理不同逻辑
    // message.MsgType: text, image, voice, video, location, link, event

    // 简单文本回复示例
    const replyMsg = {
      ToUserName: message.FromUserName,
      FromUserName: message.ToUserName,
      CreateTime: Date.now(),
      MsgType: 'text',
      Content: '收到你的消息了！'
    };

    // 构建XML回复
    const builder = new xml2js.Builder({ rootName: 'xml', headless: true });
    const xml = builder.buildObject(replyMsg);

    res.set('Content-Type', 'text/xml');
    res.send(xml);

  } catch (err) {
    console.error('处理微信消息失败:', err);
    res.send('success'); // 微信要求返回success避免重试
  }
});

// 飞书回调接口
app.post('/feishu', (req, res) => {
  console.log('📬 收到飞书回调:', req.body);

  // TODO: 处理飞书事件
  // 飞书事件验证和处理逻辑

  res.json({ code: 0, message: 'ok' });
});

// 启动服务
app.listen(PORT, '0.0.0.0', () => {
  console.log('='.repeat(50));
  console.log('🚀 微信回调服务已启动');
  console.log('='.repeat(50));
  console.log(`监听端口: ${PORT}`);
  console.log(`健康检查: http://localhost:${PORT}/health`);
  console.log(`微信回调: http://localhost:${PORT}/wechat`);
  console.log(`飞书回调: http://localhost:${PORT}/feishu`);
  console.log('='.repeat(50));
});

// 优雅退出
process.on('SIGTERM', () => {
  console.log('收到SIGTERM信号，正在关闭服务...');
  process.exit(0);
});
