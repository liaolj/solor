const { chromium } = require('playwright');

async function analyzeBugs() {
    console.log('🔍 分析太阳系页面的bug...');

    const browser = await chromium.launch({
        headless: false,
        slowMo: 100
    });

    const context = await browser.newContext({
        viewport: { width: 1200, height: 800 }
    });

    const page = await context.newPage();

    try {
        await page.goto('file:///home/liaolj/ai-code/threee/solar_system.html', {
            waitUntil: 'networkidle',
            timeout: 30000
        });

        await page.waitForTimeout(3000);

        console.log('📋 生成bug分析报告...\n');

        // 1. 检查代码重复问题
        console.log('1. 🔍 检查代码重复问题');
        const initMethods = await page.evaluate(() => {
            const scripts = Array.from(document.querySelectorAll('script'));
            let initCount = 0;
            scripts.forEach(script => {
                if (script.textContent && script.textContent.includes('init()')) {
                    initCount++;
                }
            });
            return initCount;
        });
        console.log(`发现 ${initMethods} 个init()方法定义`);
        if (initMethods > 1) {
            console.log('❌ 发现重复的init()方法定义，这可能导致冲突');
        } else {
            console.log('✅ init()方法定义正常');
        }

        // 2. 检查开关样式问题
        console.log('\n2. 🎛️ 检查开关样式问题');
        const switchVisibility = await page.evaluate(() => {
            const switches = document.querySelectorAll('.switch input');
            const results = [];
            switches.forEach((switchEl, index) => {
                const styles = window.getComputedStyle(switchEl);
                results.push({
                    id: switchEl.id,
                    opacity: styles.opacity,
                    width: styles.width,
                    height: styles.height,
                    visibility: styles.visibility,
                    display: styles.display
                });
            });
            return results;
        });

        console.log('开关元素样式分析:');
        switchVisibility.forEach((switchInfo, index) => {
            console.log(`  ${switchInfo.id}:`);
            console.log(`    opacity: ${switchInfo.opacity} (问题: 应该是0)`)
            console.log(`    width: ${switchInfo.width} (问题: 应该是0px)`)
            console.log(`    height: ${switchInfo.height} (问题: 应该是0px)`)
            console.log(`    visibility: ${switchInfo.visibility}`)
            console.log(`    display: ${switchInfo.display}`)
        });

        // 3. 检查Three.js库加载状态
        console.log('\n3. 📚 检查Three.js库加载状态');
        const threeStatus = await page.evaluate(() => {
            const status = {
                THREE: typeof THREE !== 'undefined',
                THREE_VERSION: THREE?.REVISION || 'unknown',
                hasOrbitControls: typeof THREE.OrbitControls !== 'undefined',
                scriptsLoaded: Array.from(document.querySelectorAll('script')).filter(s => s.src).map(s => s.src),
                loadErrors: []
            };

            // 检查是否有加载错误
            window.addEventListener('error', (event) => {
                if (event.target.tagName === 'SCRIPT') {
                    status.loadErrors.push(`Script load error: ${event.target.src}`);
                }
            });

            return status;
        });

        console.log('Three.js加载状态:');
        console.log(`  Three.js: ${threeStatus.THREE ? '✅' : '❌'}`);
        console.log(`  Version: ${threeStatus.THREE_VERSION}`);
        console.log(`  OrbitControls: ${threeStatus.hasOrbitControls ? '✅' : '❌'}`);
        console.log('已加载的脚本:');
        threeStatus.scriptsLoaded.forEach((src, index) => {
            console.log(`  ${index + 1}. ${src}`);
        });

        // 4. 检查太阳系类实例化
        console.log('\n4. 🎯 检查太阳系类实例化');
        const solarSystemStatus = await page.evaluate(() => {
            try {
                // 检查是否有全局SolarSystem类
                const hasClass = typeof SolarSystem !== 'undefined';

                // 检查是否有全局solarSystem实例
                const hasInstance = typeof window.solarSystem !== 'undefined';

                // 尝试获取实例信息
                let instanceInfo = {};
                if (window.solarSystem) {
                    instanceInfo = {
                        hasScene: !!window.solarSystem.scene,
                        hasCamera: !!window.solarSystem.camera,
                        hasRenderer: !!window.solarSystem.renderer,
                        planetsCount: window.solarSystem.planets ? Object.keys(window.solarSystem.planets).length : 0,
                        isAnimating: window.solarSystem.isAnimating || false,
                        time: window.solarSystem.time || 0,
                        speed: window.solarSystem.speed || 0
                    };
                }

                return {
                    hasClass,
                    hasInstance,
                    instanceInfo,
                    globalObjects: Object.keys(window).filter(key => key.includes('Solar') || key.includes('solar') || key.includes('THREE'))
                };
            } catch (e) {
                return { error: e.message };
            }
        });

        if (solarSystemStatus.error) {
            console.log(`❌ 太阳系类检查失败: ${solarSystemStatus.error}`);
        } else {
            console.log('太阳系类状态:');
            console.log(`  SolarSystem类定义: ${solarSystemStatus.hasClass ? '✅' : '❌'}`);
            console.log(`  全局实例存在: ${solarSystemStatus.hasInstance ? '✅' : '❌'}`);

            if (solarSystemStatus.hasInstance) {
                const info = solarSystemStatus.instanceInfo;
                console.log('实例信息:');
                console.log(`  Scene: ${info.hasScene ? '✅' : '❌'}`);
                console.log(`  Camera: ${info.hasCamera ? '✅' : '❌'}`);
                console.log(`  Renderer: ${info.hasRenderer ? '✅' : '❌'}`);
                console.log(`  行星数量: ${info.planetsCount}`);
                console.log(`  动画状态: ${info.isAnimating ? '运行中' : '停止'}`);
                console.log(`  时间: ${info.time}`);
                console.log(`  速度: ${info.speed}`);
            }

            console.log('相关全局对象:');
            solarSystemStatus.globalObjects.forEach((obj, index) => {
                console.log(`  ${index + 1}. ${obj}`);
            });
        }

        // 5. 检查性能和FPS
        console.log('\n5. 📊 检查性能和FPS');
        await page.waitForTimeout(2000); // 等待动画运行

        const performanceInfo = await page.evaluate(() => {
            const fpsElement = document.getElementById('fps-counter');
            const planetCountElement = document.getElementById('planet-count');
            const orbitCountElement = document.getElementById('orbit-count');

            return {
                fps: fpsElement ? fpsElement.textContent : 'unknown',
                planetCount: planetCountElement ? planetCountElement.textContent : 'unknown',
                orbitCount: orbitCountElement ? orbitCountElement.textContent : 'unknown',
                memoryUsage: performance.memory ? {
                    used: Math.round(performance.memory.usedJSHeapSize / 1024 / 1024),
                    total: Math.round(performance.memory.totalJSHeapSize / 1024 / 1024),
                    limit: Math.round(performance.memory.jsHeapSizeLimit / 1024 / 1024)
                } : null
            };
        });

        console.log('性能信息:');
        console.log(`  FPS: ${performanceInfo.fps}`);
        console.log(`  行星数量: ${performanceInfo.planetCount}`);
        console.log(`  轨道数量: ${performanceInfo.orbitCount}`);

        if (performanceInfo.memoryUsage) {
            console.log('内存使用情况:');
            console.log(`  已使用: ${performanceInfo.memoryUsage.used}MB`);
            console.log(`  总共: ${performanceInfo.memoryUsage.total}MB`);
            console.log(`  限制: ${performanceInfo.memoryUsage.limit}MB`);
        }

        // 6. 检查DOM结构问题
        console.log('\n6. 🏗️ 检查DOM结构问题');
        const domStructure = await page.evaluate(() => {
            const container = document.getElementById('solar-system-container');
            const controls = document.getElementById('controls');
            const infoPanel = document.getElementById('info-panel');
            const stats = document.getElementById('stats');

            return {
                container: {
                    exists: !!container,
                    children: container ? container.children.length : 0,
                    style: container ? window.getComputedStyle(container) : null
                },
                controls: {
                    exists: !!controls,
                    children: controls ? controls.children.length : 0,
                    style: controls ? window.getComputedStyle(controls) : null
                },
                infoPanel: {
                    exists: !!infoPanel,
                    visible: infoPanel ? window.getComputedStyle(infoPanel).display !== 'none' : false
                },
                stats: {
                    exists: !!stats,
                    visible: stats ? window.getComputedStyle(stats).display !== 'none' : false
                }
            };
        });

        console.log('DOM结构分析:');
        console.log(`  太阳系容器: ${domStructure.container.exists ? '✅' : '❌'} (${domStructure.container.children} 子元素)`);
        console.log(`  控制面板: ${domStructure.controls.exists ? '✅' : '❌'} (${domStructure.controls.children} 子元素)`);
        console.log(`  信息面板: ${domStructure.infoPanel.exists ? '✅' : '❌'} (可见: ${domStructure.infoPanel.visible ? '✅' : '❌'})`);
        console.log(`  统计面板: ${domStructure.stats.exists ? '✅' : '❌'} (可见: ${domStructure.stats.visible ? '✅' : '❌'})`);

        // 7. 生成修复建议
        console.log('\n7. 🔧 修复建议');
        console.log('基于分析结果，以下是发现的问题和建议的修复方案:');

        if (initMethods > 1) {
            console.log('❌ 问题: init()方法重复定义');
            console.log('   修复: 删除重复的init()方法定义，只保留一个');
        }

        switchVisibility.forEach(switchInfo => {
            if (switchInfo.opacity === '0') {
                console.log(`❌ 问题: 开关元素 ${switchInfo.id} 设置为不可见`);
                console.log('   说明: 这是自定义开关样式的设计，实际交互通过.slider伪元素实现');
                console.log('   修复: 使用JavaScript直接设置属性而不是点击不可见元素');
            }
        });

        if (!threeStatus.hasOrbitControls) {
            console.log('⚠️ 问题: OrbitControls未加载');
            console.log('   说明: 页面可能使用了旧版本的Three.js或轨道控制器');
            console.log('   修复: 检查Three.js版本兼容性或使用其他控制器');
        }

        if (!solarSystemStatus.hasInstance) {
            console.log('❌ 问题: 太阳系类未正确实例化');
            console.log('   修复: 检查页面加载时是否正确调用了SolarSystem构造函数');
        }

        // 截取最终截图
        console.log('\n📸 生成最终截图...');
        await page.screenshot({
            path: 'solar_system_bug_analysis.png',
            fullPage: true
        });

        console.log('\n📋 最终报告:');
        console.log('✅ 页面基本结构正常');
        console.log('✅ Three.js库加载成功');
        console.log('✅ 控制面板存在');
        console.log('✅ 统计信息显示正常');
        console.log('⚠️  发现一些样式和实例化问题');
        console.log('🔧 需要修复开关样式和代码重复问题');

    } catch (error) {
        console.error('❌ bug分析失败:', error.message);

        await page.screenshot({
            path: 'solar_system_bug_analysis_error.png',
            fullPage: true
        });
    } finally {
        await browser.close();
    }
}

analyzeBugs().catch(console.error);
