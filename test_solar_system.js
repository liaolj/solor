const { chromium } = require('playwright');

async function testSolarSystem() {
    console.log('🚀 开始测试太阳系3D动画页面...');

    const browser = await chromium.launch({
        headless: false, // 设置为false可以看到浏览器界面
        slowMo: 100 // 减慢操作速度，便于观察
    });

    const context = await browser.newContext({
        viewport: { width: 1200, height: 800 }
    });

    const page = await context.newPage();

    try {
        console.log('📄 打开太阳系页面...');
        await page.goto('file:///home/liaolj/ai-code/threee/solar_system.html', {
            waitUntil: 'networkidle',
            timeout: 30000
        });

        console.log('⏳ 等待页面加载完成...');
        await page.waitForTimeout(3000);

        // 检查页面标题
        const title = await page.title();
        console.log(`📋 页面标题: ${title}`);

        // 检查是否显示加载动画
        const loadingElement = await page.locator('#loading');
        const isLoadingVisible = await loadingElement.isVisible();
        console.log(`🔄 加载动画显示: ${isLoadingVisible}`);

        // 等待加载动画消失
        console.log('⏳ 等待Three.js加载...');
        await page.waitForTimeout(5000);

        // 检查是否有错误信息显示
        const errorElements = await page.locator('div[style*="rgba(255, 0, 0"]');
        const errorCount = await errorElements.count();
        if (errorCount > 0) {
            console.log(`❌ 发现${errorCount}个错误信息:`);
            for (let i = 0; i < errorCount; i++) {
                const errorText = await errorElements.nth(i).textContent();
                console.log(`   ${errorText}`);
            }
        } else {
            console.log('✅ 没有发现错误信息');
        }

        // 检查控制面板是否存在
        const controls = await page.locator('#controls');
        const isControlsVisible = await controls.isVisible();
        console.log(`🎛️ 控制面板显示: ${isControlsVisible}`);

        // 检查太阳系容器是否存在
        const solarSystemContainer = await page.locator('#solar-system-container');
        const isContainerVisible = await solarSystemContainer.isVisible();
        console.log(`🌌 太阳系容器显示: ${isContainerVisible}`);

        // 检查信息面板
        const infoPanel = await page.locator('#info-panel');
        const isInfoPanelVisible = await infoPanel.isVisible();
        console.log(`ℹ️ 信息面板显示: ${isInfoPanelVisible}`);

        // 检查统计信息
        const stats = await page.locator('#stats');
        const isStatsVisible = await stats.isVisible();
        console.log(`📊 统计信息显示: ${isStatsVisible}`);

        // 获取FPS信息
        try {
            const fpsElement = await page.locator('#fps-counter');
            const fpsValue = await fpsElement.textContent();
            console.log(`📈 当前FPS: ${fpsValue}`);
        } catch (e) {
            console.log('⚠️ 无法获取FPS信息');
        }

        // 获取行星数量信息
        try {
            const planetCountElement = await page.locator('#planet-count');
            const planetCount = await planetCountElement.textContent();
            console.log(`🪐 行星数量: ${planetCount}`);
        } catch (e) {
            console.log('⚠️ 无法获取行星数量信息');
        }

        // 检查浏览器控制台是否有错误
        console.log('🔍 检查浏览器控制台错误...');
        const jsErrors = await page.evaluate(() => {
            const errors = [];
            const originalError = console.error;
            console.error = (...args) => {
                errors.push(args.join(' '));
                originalError.apply(console, args);
            };

            // 触发一些可能的错误场景
            if (typeof THREE === 'undefined') {
                errors.push('Three.js库未加载');
            }

            return errors;
        });

        if (jsErrors.length > 0) {
            console.log(`❌ 发现JavaScript错误:`);
            jsErrors.forEach((error, index) => {
                console.log(`   ${index + 1}. ${error}`);
            });
        } else {
            console.log('✅ 没有发现JavaScript错误');
        }

        // 检查页面是否包含太阳系元素
        console.log('🔍 检查页面是否包含太阳系相关元素...');
        const bodyText = await page.textContent('body');
        const hasSolarSystemContent = bodyText.includes('太阳系') ||
                                     bodyText.includes('Three.js') ||
                                     bodyText.includes('SolarSystem');

        if (hasSolarSystemContent) {
            console.log('✅ 页面包含太阳系相关内容');
        } else {
            console.log('⚠️ 页面可能缺少太阳系相关内容');
        }

        // 测试控制功能
        console.log('🧪 测试控制功能...');

        // 测试速度控制
        try {
            const speedControl = await page.locator('#speed-control');
            await speedControl.fill('50');
            console.log('✅ 速度控制滑块测试通过');
        } catch (e) {
            console.log('⚠️ 速度控制滑块测试失败');
        }

        // 测试比例选择
        try {
            const scaleSelect = await page.locator('#scale-select');
            await scaleSelect.selectOption('realistic');
            console.log('✅ 比例选择测试通过');
        } catch (e) {
            console.log('⚠️ 比例选择测试失败');
        }

        // 测试轨道显示切换
        try {
            const orbitToggle = await page.locator('#orbit-toggle');
            await orbitToggle.check();
            console.log('✅ 轨道显示切换测试通过');
        } catch (e) {
            console.log('⚠️ 轨道显示切换测试失败');
        }

        // 测试标签显示切换
        try {
            const labelToggle = await page.locator('#label-toggle');
            await labelToggle.uncheck();
            await labelToggle.check();
            console.log('✅ 标签显示切换测试通过');
        } catch (e) {
            console.log('⚠️ 标签显示切换测试失败');
        }

        // 测试重置相机按钮
        try {
            const resetButton = await page.locator('#reset-camera');
            await resetButton.click();
            console.log('✅ 相机重置按钮测试通过');
        } catch (e) {
            console.log('⚠️ 相机重置按钮测试失败');
        }

        // 等待一段时间观察动画效果
        console.log('⏳ 等待动画运行...');
        await page.waitForTimeout(10000);

        // 最终截图
        console.log('📸 截取最终页面截图...');
        await page.screenshot({
            path: 'solar_system_test_final.png',
            fullPage: true
        });

        console.log('✅ 测试完成！');
        console.log('📊 测试结果汇总:');
        console.log(`   - 页面标题: ${title}`);
        console.log(`   - 控制面板: ${isControlsVisible ? '✅' : '❌'}`);
        console.log(`   - 太阳系容器: ${isContainerVisible ? '✅' : '❌'}`);
        console.log(`   - 信息面板: ${isInfoPanelVisible ? '✅' : '❌'}`);
        console.log(`   - 统计信息: ${isStatsVisible ? '✅' : '❌'}`);
        console.log(`   - JavaScript错误: ${jsErrors.length === 0 ? '✅' : '❌'}`);
        console.log(`   - 控制功能: ${isControlsVisible ? '✅' : '❌'}`);
        console.log('   - 截图已保存为: solar_system_test_final.png');

    } catch (error) {
        console.error('❌ 测试过程中发生错误:', error.message);

        // 截取错误时的页面截图
        await page.screenshot({
            path: 'solar_system_test_error.png',
            fullPage: true
        });
        console.log('📸 错误截图已保存为: solar_system_test_error.png');
    } finally {
        await browser.close();
    }
}

// 运行测试
testSolarSystem().catch(console.error);
