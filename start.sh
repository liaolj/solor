#!/bin/bash

echo "🌟 太阳系3D动画系统启动脚本 🌟"
echo "================================="
echo ""
echo "服务器启动中..."
echo "访问地址: http://localhost:8005"
echo ""
echo "页面列表:"
echo "  🏠 主页: http://localhost:8005/demo.html"
echo "  🪐 太阳系动画: http://localhost:8005/solar_system.html"
echo "  🧪 系统测试: http://localhost:8005/test.html"
echo "  🧪 简单测试: http://localhost:8005/simple_test.html"
echo "  🔧 故障排除: http://localhost:8005/troubleshoot.html"
echo "  🐛 调试模式: http://localhost:8005/debug.html"
echo "  ⚡ 性能监控: http://localhost:8005/performance.html"
echo "  📖 文档: http://localhost:8005/README.md"
echo ""
echo "按 Ctrl+C 停止服务器"
echo ""

# 启动HTTP服务器
python3 -m http.server 8005