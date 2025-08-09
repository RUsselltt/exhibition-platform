// 展会资讯平台 JavaScript

// 全局函数：打开展会详情页
function openExhibitionDetail(exhibitionId) {
    // 所有展会都跳转到示例详情页
    window.open('exhibition-detail.html', '_blank');
}

document.addEventListener('DOMContentLoaded', function() {
    // Tab切换功能
    const navItems = document.querySelectorAll('.nav-item');
    const tabContents = document.querySelectorAll('.tab-content');
    
    // 初始化展会列表（延迟执行确保DOM完全加载）
    setTimeout(() => {
        if (typeof initializeExhibitionList === 'function') {
            initializeExhibitionList();
        }
    }, 100);

    navItems.forEach(item => {
        item.addEventListener('click', function() {
            const targetTab = this.getAttribute('data-tab');
            
            // 移除所有active类
            navItems.forEach(nav => nav.classList.remove('active'));
            tabContents.forEach(tab => tab.classList.remove('active'));
            
            // 添加active类到当前选中项
            this.classList.add('active');
            document.getElementById(targetTab).classList.add('active');
        });
    });

    // 界面元素
    const initialSearchContainer = document.getElementById('initial-search-container');
    const chatModeContainer = document.getElementById('chat-mode-container');
    const appContainer = document.querySelector('.app-container');
    
    // 居中搜索功能
    const centerSearchInput = document.getElementById('center-search-input');
    const centerSendBtn = document.getElementById('center-send-btn');
    const centerVoiceBtn = document.getElementById('center-voice-btn');
    
    // 对话页面功能
    const backToSearchBtn = document.getElementById('back-to-search');
    const continueAskingDiv = document.getElementById('continue-asking');
    const continueInput = document.getElementById('continue-input');
    const continueSendBtn = document.getElementById('continue-send-btn');
    const chatInputArea = document.getElementById('chat-input-area');
    const chatSummary = document.getElementById('chat-summary');
    const historyBtn = document.getElementById('history-btn');
    
    // 对话模式功能
    const chatInput = document.getElementById('chat-input');
    const sendMessageBtn = document.getElementById('send-message-btn');
    const voiceInputBtn = document.getElementById('voice-input-btn');
    const chatMessages = document.getElementById('chat-messages');
    
    let isRecording = false;
    let messageIdCounter = 0;
    let currentRecommendations = [];
    let isInChatMode = false;

    // 居中搜索功能
    centerSendBtn.addEventListener('click', function() {
        startChatFromCenter();
    });

    centerSearchInput.addEventListener('input', function() {
        this.style.height = 'auto';
        this.style.height = Math.min(this.scrollHeight, 120) + 'px';
        
        const hasContent = this.value.trim().length > 0;
        centerSendBtn.disabled = !hasContent;
    });

    centerSearchInput.addEventListener('keydown', function(e) {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            startChatFromCenter();
        }
    });

    // 居中语音功能
    centerVoiceBtn.addEventListener('click', function() {
        if (isRecording) {
            stopRecording(centerSearchInput, centerVoiceBtn);
        } else {
            startRecording(centerSearchInput, centerVoiceBtn);
        }
    });

    // 返回搜索页面按钮
    backToSearchBtn.addEventListener('click', function() {
        switchToSearchMode();
    });

    // 历史对话按钮
    historyBtn.addEventListener('click', function() {
        showHistoryDialog();
    });

    // 继续追问功能
    continueSendBtn.addEventListener('click', function() {
        const question = continueInput.value.trim();
        if (question) {
            sendContinueQuestion(question);
        }
    });

    continueInput.addEventListener('keydown', function(e) {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            const question = continueInput.value.trim();
            if (question) {
                sendContinueQuestion(question);
            }
        }
    });

    // 智能建议点击事件
    document.addEventListener('click', function(e) {
        if (e.target.closest('.suggestion-item')) {
            const suggestionItem = e.target.closest('.suggestion-item');
            const question = suggestionItem.getAttribute('data-question');
            if (question) {
                // 将建议问题填入输入框并发送
                sendContinueQuestion(question);
            }
        }
    });

    // 个人中心菜单项点击事件
    document.addEventListener('click', function(e) {
        if (e.target.closest('.menu-item')) {
            const menuItem = e.target.closest('.menu-item');
            const menuText = menuItem.querySelector('span').textContent;
            
            // 添加点击效果
            menuItem.style.transform = 'scale(0.98)';
            setTimeout(() => {
                menuItem.style.transform = 'scale(1)';
            }, 150);
            
            // 根据菜单项显示不同内容
            switch(menuText) {
                case '我的关注':
                    showMyFollowDialog();
                    break;
                case '关于我们':
                    showAboutUsDialog();
                    break;
                case '帮助中心':
                    showHelpCenterDialog();
                    break;
            }
        }
    });

    // 推荐问题按钮功能
    document.addEventListener('click', function(e) {
        if (e.target.classList.contains('question-btn')) {
            const question = e.target.getAttribute('data-question');
            centerSearchInput.value = question;
            
            // 自动调整输入框高度
            centerSearchInput.style.height = 'auto';
            centerSearchInput.style.height = Math.min(centerSearchInput.scrollHeight, 120) + 'px';
            
            // 启用发送按钮
            centerSendBtn.disabled = false;
            
            // 聚焦到输入框
            centerSearchInput.focus();
        }
    });

    // 对话模式功能
    sendMessageBtn.addEventListener('click', function() {
        sendChatMessage();
    });

    chatInput.addEventListener('input', function() {
        this.style.height = 'auto';
        this.style.height = Math.min(this.scrollHeight, 120) + 'px';
        
        const hasContent = this.value.trim().length > 0;
        sendMessageBtn.disabled = !hasContent;
    });

    chatInput.addEventListener('keydown', function(e) {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            sendChatMessage();
        }
    });

    // 语音输入功能
    voiceInputBtn.addEventListener('click', function() {
        if (isRecording) {
            stopRecording(chatInput, voiceInputBtn);
        } else {
            startRecording(chatInput, voiceInputBtn);
        }
    });

    // 推荐区域切换
    recommendationsToggle.addEventListener('click', function() {
        const isVisible = exhibitionRecommendations.style.display !== 'none';
        if (isVisible) {
            exhibitionRecommendations.style.display = 'none';
            this.textContent = '展开 ▼';
        } else {
            exhibitionRecommendations.style.display = 'block';
            this.textContent = '收起 ▲';
        }
    });

    // 快速问题按钮
    document.addEventListener('click', function(e) {
        if (e.target.classList.contains('quick-btn')) {
            const question = e.target.getAttribute('data-question');
            chatInput.value = question;
            sendChatMessage();
        }
    });

    // 界面切换函数
        function startChatFromCenter() {
        const message = centerSearchInput.value.trim();
        if (!message) return;

        // 生成对话总结
        const summary = generateChatSummary(message);
        chatSummary.textContent = summary;

        // 切换到对话模式
        switchToChatMode();
        
        // 隐藏原始输入区域
        chatInputArea.style.display = 'none';
        
        // 添加用户消息到对话区域
        addChatMessage(message, 'user');
        
        // 开始AI思考和回复
        addThinkingIndicator(false);
        const thinkingTime = 2000;
        
        setTimeout(() => {
            removeThinkingIndicator();
            const aiResponse = generateXiaochaResponse(message, false);
            addChatMessage(aiResponse.text, 'ai');
            
            if (aiResponse.exhibitions && aiResponse.exhibitions.length > 0) {
                addExhibitionCards(aiResponse.exhibitions);
            }
        }, thinkingTime);
    }

    function switchToChatMode() {
        isInChatMode = true;
        
        // 隐藏居中搜索界面
        initialSearchContainer.style.display = 'none';
        
        // 显示对话模式界面
        chatModeContainer.style.display = 'flex';
        
        // 隐藏底部导航
        appContainer.classList.add('chat-mode');
        
        // 清空居中搜索输入
        centerSearchInput.value = '';
        centerSearchInput.style.height = 'auto';
        centerSendBtn.disabled = true;
    }

    function switchToSearchMode() {
        isInChatMode = false;
        
        // 重置对话总结
        chatSummary.textContent = '对话总结';
        
        // 显示居中搜索界面
        initialSearchContainer.style.display = 'flex';
        
        // 隐藏对话模式界面
        chatModeContainer.style.display = 'none';
        
        // 显示底部导航
        appContainer.classList.remove('chat-mode');
        
        // 显示原始输入区域
        chatInputArea.style.display = 'block';
        
        // 清空对话记录
        chatMessages.innerHTML = '';
        messageIdCounter = 0;
        
        // 隐藏继续追问区域
        hideContinueAsking();
    }

    function startRecording(inputElement, voiceButton) {
        if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
            const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
            const recognition = new SpeechRecognition();
            
            recognition.lang = 'zh-CN';
            recognition.continuous = false;
            recognition.interimResults = false;
            
            recognition.onstart = function() {
                isRecording = true;
                voiceButton.classList.add('recording');
                inputElement.placeholder = '正在听取您的语音...';
            };
            
            recognition.onresult = function(event) {
                const transcript = event.results[0][0].transcript;
                inputElement.value = transcript;
                
                // 根据当前模式执行相应操作
                if (inputElement === centerSearchInput) {
                    startChatFromCenter();
                } else {
                    sendChatMessage();
                }
            };
            
            recognition.onerror = function(event) {
                console.error('语音识别错误:', event.error);
                stopRecording(inputElement, voiceButton);
            };
            
            recognition.onend = function() {
                stopRecording(inputElement, voiceButton);
            };
            
            recognition.start();
        } else {
            alert('您的浏览器不支持语音识别功能');
        }
    }

    function stopRecording(inputElement, voiceButton) {
        isRecording = false;
        voiceButton.classList.remove('recording');
        
        if (inputElement === centerSearchInput) {
            inputElement.placeholder = '搜索展会信息、行业动态、参展建议...';
        } else {
            inputElement.placeholder = '告诉小查您的需求...';
        }
    }

        function sendChatMessage() {
        const message = chatInput.value.trim();
        if (!message) return;

        // 生成对话总结
        const summary = generateChatSummary(message);
        chatSummary.textContent = summary;

        // 隐藏原始输入区域
        chatInputArea.style.display = 'none';

        // 添加用户消息
        addChatMessage(message, 'user');

        // 清空输入并重置高度
        chatInput.value = '';
        chatInput.style.height = 'auto';
        sendMessageBtn.disabled = true;

        // 添加思考动画
        addThinkingIndicator(false);

        // 模拟AI思考和回复
        const thinkingTime = 2000;
        setTimeout(() => {
            removeThinkingIndicator();
            const aiResponse = generateXiaochaResponse(message, false);
            addChatMessage(aiResponse.text, 'ai');
            
            // 如果有推荐展会，添加到对话中
            if (aiResponse.exhibitions && aiResponse.exhibitions.length > 0) {
                addExhibitionCards(aiResponse.exhibitions);
            }
        }, thinkingTime);
    }

    function addChatMessage(text, sender) {
        const messageId = ++messageIdCounter;
        const currentTime = new Date().toLocaleTimeString('zh-CN', { 
            hour: '2-digit', 
            minute: '2-digit' 
        });
        
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${sender}-message`;
        messageDiv.id = `message-${messageId}`;
        
        messageDiv.innerHTML = `
            <div class="message-wrapper">
                <div class="message-avatar">
                    <span class="avatar-icon">${sender === 'user' ? 'U' : '小'}</span>
                </div>
                <div class="message-content">
                    <div class="message-header">
                        <span class="sender-name">${sender === 'user' ? '您' : '小查'}</span>
                        <span class="message-time">${currentTime}</span>
                    </div>
                    <div class="message-text">
                        ${formatMessageText(text)}
                    </div>
                </div>
            </div>
        `;
        
        chatMessages.appendChild(messageDiv);
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }

    function formatMessageText(text) {
        // 支持基本的Markdown格式
        return text
            .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
            .replace(/\n/g, '<br>')
            .split('\n').map(line => `<p>${line}</p>`).join('');
    }

    function addThinkingIndicator(isDeepThinking) {
        const thinkingDiv = document.createElement('div');
        thinkingDiv.className = `message ai-message thinking-message`;
        thinkingDiv.id = 'thinking-indicator';
        
        const thinkingClass = isDeepThinking ? 'deep-thinking-indicator' : 'thinking-indicator';
        const thinkingText = isDeepThinking ? '🧠 小查正在深度思考中...' : '💭 小查正在思考中...';
        
        thinkingDiv.innerHTML = `
            <div class="message-wrapper">
                <div class="message-avatar">
                    <span class="avatar-icon">小</span>
                </div>
                <div class="message-content">
                    <div class="message-text">
                        <div class="${thinkingClass}">
                            <span>${thinkingText}</span>
                            <div class="thinking-dots">
                                <span></span>
                                <span></span>
                                <span></span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        chatMessages.appendChild(thinkingDiv);
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }

    function removeThinkingIndicator() {
        const thinkingElement = document.getElementById('thinking-indicator');
        if (thinkingElement) {
            thinkingElement.remove();
        }
    }

    function addExhibitionCards(exhibitions) {
        currentRecommendations = exhibitions;
        
        // 创建简化的展会推荐卡片
        const exhibitionCardsHTML = exhibitions.map(exhibition => `
            <div class="exhibition-card-simple" onclick="openExhibitionDetail('${exhibition.id}')">
                <div class="card-header">
                    <h4 class="card-title">${exhibition.title}</h4>
                    <span class="card-arrow">→</span>
                </div>
                <div class="card-meta">
                    <span class="card-info">📅 ${exhibition.date}</span>
                    <span class="card-info">📍 ${exhibition.location}</span>
                </div>
                <p class="card-reason">${exhibition.reason}</p>
            </div>
        `).join('');
        
        // 创建独立的展会推荐区域
        const recommendationsDiv = document.createElement('div');
        recommendationsDiv.className = 'exhibition-recommendations';
        recommendationsDiv.id = `recommendations-${++messageIdCounter}`;
        
        recommendationsDiv.innerHTML = `
            <div class="recommendations-header">
                <span class="recommend-icon">🎯</span>
                <span class="recommend-title">为您推荐的展会</span>
            </div>
            <div class="recommendations-grid">
                ${exhibitionCardsHTML}
            </div>
        `;
        
        chatMessages.appendChild(recommendationsDiv);
        chatMessages.scrollTop = chatMessages.scrollHeight;
        
        // 显示继续追问区域
        showContinueAsking();
    }

    function sendContinueQuestion(question) {
        // 清空输入
        continueInput.value = '';
        
        // 隐藏继续追问区域
        hideContinueAsking();
        
        // 添加用户消息
        addChatMessage(question, 'user');
        
        // 模拟AI回复
        addThinkingIndicator(false);
        setTimeout(() => {
            removeThinkingIndicator();
            const aiResponse = generateXiaochaResponse(question, false);
            addChatMessage(aiResponse.text, 'ai');
            
            if (aiResponse.exhibitions && aiResponse.exhibitions.length > 0) {
                addExhibitionCards(aiResponse.exhibitions);
            }
        }, 2000);
    }

    function showContinueAsking() {
        // 显示智能建议
        const smartSuggestions = document.getElementById('smart-suggestions');
        if (smartSuggestions) {
            smartSuggestions.style.display = 'block';
        }
        continueAskingDiv.style.display = 'block';
    }

    function hideContinueAsking() {
        // 隐藏智能建议
        const smartSuggestions = document.getElementById('smart-suggestions');
        if (smartSuggestions) {
            smartSuggestions.style.display = 'none';
        }
        continueAskingDiv.style.display = 'none';
    }

    // 个人中心弹窗函数
    function showMyFollowDialog() {
        const dialog = document.createElement('div');
        dialog.className = 'profile-dialog-overlay';
        dialog.innerHTML = `
            <div class="profile-dialog">
                <div class="profile-dialog-header">
                    <h3>我的关注</h3>
                    <button class="profile-close-btn">&times;</button>
                </div>
                <div class="profile-dialog-content">
                    <div class="follow-list">
                        <div class="follow-item">
                            <span class="follow-icon">🏭</span>
                            <div class="follow-info">
                                <h4>汉诺威工业博览会</h4>
                                <p>2024年4月22日 - 4月26日</p>
                            </div>
                            <button class="unfollow-btn">取消关注</button>
                        </div>
                        <div class="follow-item">
                            <span class="follow-icon">💻</span>
                            <div class="follow-info">
                                <h4>CES国际消费电子展</h4>
                                <p>2024年1月9日 - 1月12日</p>
                            </div>
                            <button class="unfollow-btn">取消关注</button>
                        </div>
                        <div class="follow-item">
                            <span class="follow-icon">🔧</span>
                            <div class="follow-info">
                                <h4>泰国工业博览会</h4>
                                <p>2024年5月15日 - 5月18日</p>
                            </div>
                            <button class="unfollow-btn">取消关注</button>
                        </div>
                    </div>
                </div>
            </div>
        `;
        document.body.appendChild(dialog);
        setupDialogClose(dialog);
    }

    function showAboutUsDialog() {
        const dialog = document.createElement('div');
        dialog.className = 'profile-dialog-overlay';
        dialog.innerHTML = `
            <div class="profile-dialog">
                <div class="profile-dialog-header">
                    <h3>关于我们</h3>
                    <button class="profile-close-btn">&times;</button>
                </div>
                <div class="profile-dialog-content">
                    <div class="about-content">
                        <div class="about-section">
                            <h4>🎯 展查查</h4>
                            <p>专业的国际会展资讯平台</p>
                        </div>
                        <div class="about-section">
                            <h4>💡 我们的使命</h4>
                            <p>为全球参展商提供精准、及时的展会信息，通过AI技术实现个性化推荐，让每一次参展都更有价值。</p>
                        </div>
                        <div class="about-section">
                            <h4>🌟 核心优势</h4>
                            <ul>
                                <li>🤖 AI智能推荐系统</li>
                                <li>🌍 全球展会数据覆盖</li>
                                <li>📱 移动端优化体验</li>
                                <li>💬 实时咨询服务</li>
                            </ul>
                        </div>
                        <div class="about-section">
                            <h4>📧 联系我们</h4>
                            <p>邮箱: contact@zhanchaha.com</p>
                            <p>电话: +86 400-123-4567</p>
                        </div>
                    </div>
                </div>
            </div>
        `;
        document.body.appendChild(dialog);
        setupDialogClose(dialog);
    }

    function showHelpCenterDialog() {
        const dialog = document.createElement('div');
        dialog.className = 'profile-dialog-overlay';
        dialog.innerHTML = `
            <div class="profile-dialog">
                <div class="profile-dialog-header">
                    <h3>帮助中心</h3>
                    <button class="profile-close-btn">&times;</button>
                </div>
                <div class="profile-dialog-content">
                    <div class="help-content">
                        <div class="help-section">
                            <h4>📱 如何使用</h4>
                            <div class="help-item">
                                <strong>Q: 如何搜索展会？</strong>
                                <p>A: 在首页搜索框中输入关键词，或点击AI对话进行智能推荐。</p>
                            </div>
                            <div class="help-item">
                                <strong>Q: 如何关注展会？</strong>
                                <p>A: 在展会详情页点击"关注"按钮，可在"我的关注"中查看。</p>
                            </div>
                        </div>
                        <div class="help-section">
                            <h4>🤖 AI功能</h4>
                            <div class="help-item">
                                <strong>Q: AI推荐如何工作？</strong>
                                <p>A: 基于您的搜索历史和兴趣偏好，智能推荐相关展会。</p>
                            </div>
                        </div>
                        <div class="help-section">
                            <h4>🛠️ 常见问题</h4>
                            <div class="help-item">
                                <strong>Q: 忘记密码怎么办？</strong>
                                <p>A: 请联系客服 contact@zhanchaha.com 重置密码。</p>
                            </div>
                            <div class="help-item">
                                <strong>Q: 如何联系客服？</strong>
                                <p>A: 邮箱: contact@zhanchaha.com<br/>电话: +86 400-123-4567</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
        document.body.appendChild(dialog);
        setupDialogClose(dialog);
    }

    function setupDialogClose(dialog) {
        const closeBtn = dialog.querySelector('.profile-close-btn');
        closeBtn.addEventListener('click', () => {
            dialog.remove();
        });
        
        // 点击背景关闭
        dialog.addEventListener('click', (e) => {
            if (e.target === dialog) {
                dialog.remove();
            }
        });
    }

    // 生成对话总结
    function generateChatSummary(userMessage) {
        const summaries = {
            '2025年最热展会-CES': 'CES展会搜索趋势分析',
            'CES 展': 'CES热门搜索咨询',
            'trend': 'CES展会搜索趋势分析',
            '趋势分析': 'CES热门搜索咨询',
            '泰国': '泰国工业展会咨询',
            '科技创新': '科技创新展会咨询',
            '工业制造': '工业制造展会推荐',
            '汽车交通': '汽车交通展会信息',
            '时尚服装': '时尚服装展会查询',
            '建筑建材': '建筑建材展会咨询',
            '食品饮料': '食品饮料展会信息',
            'CES': 'CES消费电子展咨询',
            '汉诺威': '汉诺威工业展咨询',
            '巴塞尔': '巴塞尔钟表展咨询',
            '米兰': '米兰家具展咨询'
        };

        // 根据用户消息生成总结
        for (const [keyword, summary] of Object.entries(summaries)) {
            if (userMessage.includes(keyword)) {
                return summary;
            }
        }

        // 默认总结
        return '展会信息咨询';
    }

    // 显示历史对话
    function showHistoryDialog() {
        const historyDialog = document.createElement('div');
        historyDialog.className = 'history-dialog';
        historyDialog.innerHTML = `
            <div class="history-dialog-content">
                <div class="history-dialog-header">
                    <h3>历史对话</h3>
                    <button class="history-close-btn">×</button>
                </div>
                <div class="history-list">
                    <div class="history-item">
                        <span class="history-title">科技创新展会咨询</span>
                        <span class="history-time">15:48</span>
                    </div>
                    <div class="history-item">
                        <span class="history-title">工业制造展会推荐</span>
                        <span class="history-time">14:30</span>
                    </div>
                    <div class="history-item">
                        <span class="history-title">CES消费电子展咨询</span>
                        <span class="history-time">13:15</span>
                    </div>
                </div>
            </div>
        `;

        document.body.appendChild(historyDialog);

        // 关闭按钮事件
        const closeBtn = historyDialog.querySelector('.history-close-btn');
        closeBtn.addEventListener('click', function() {
            document.body.removeChild(historyDialog);
        });

        // 点击背景关闭
        historyDialog.addEventListener('click', function(e) {
            if (e.target === historyDialog) {
                document.body.removeChild(historyDialog);
            }
        });
    }

    function generateSimpleAIResponse(question) {
        const responses = {
            '工业制造': `🏭 <strong>工业制造展会推荐：</strong><br><br>
                        • <strong>汉诺威工业博览会</strong> - 全球最大工业展<br>
                        • <strong>中国国际工业博览会</strong> - 亚洲领先工业展<br>
                        • <strong>慕尼黑国际机械博览会</strong> - 欧洲权威机械展<br><br>
                        💡 这些展会都展示最新的工业4.0技术和智能制造解决方案。`,
            
            '科技创新': `💻 <strong>科技创新展会推荐：</strong><br><br>
                        • <strong>CES消费电子展</strong> - 全球科技风向标<br>
                        • <strong>世界移动通信大会</strong> - 移动技术盛会<br>
                        • <strong>柏林国际电子展</strong> - 欧洲电子创新展<br><br>
                        🚀 展示人工智能、物联网、5G等前沿技术。`,
            
            '参展': `🎯 <strong>参展建议：</strong><br><br>
                     • <strong>明确目标</strong> - 学习、采购还是合作<br>
                     • <strong>提前规划</strong> - 展前3个月开始准备<br>
                     • <strong>重点关注</strong> - 选择2-3个核心展会<br>
                     • <strong>预算分配</strong> - 展位40%，差旅30%，营销30%<br><br>
                     📋 需要具体的参展计划吗？`
        };

        // 智能匹配关键词
        for (const [key, response] of Object.entries(responses)) {
            if (question.includes(key)) {
                return response;
            }
        }

        // 默认回复
        return `🤖 <strong>AI分析您的需求：</strong><br><br>
                根据您的描述"${question}"，我为您分析相关的展会机会：<br><br>
                • 相关行业展会推荐<br>
                • 参展时间和地点建议<br>
                • 预期收益分析<br>
                • 参展策略建议<br><br>
                💬 您可以告诉我更具体的需求，比如关注的行业、预算范围、地域偏好等。`;
    }

    function generateXiaochaResponse(question, isDeepThinking) {
        // 展会数据库
        const exhibitionsDB = {
            industrial: [
                {
                    id: 'hannover-messe',
                    title: '汉诺威工业博览会',
                    location: '德国汉诺威',
                    date: '2024.04.22-04.26',
                    imageClass: 'hannover-bg',
                    icon: '🏭',
                    reason: '全球最大的工业展会，工业4.0和智能制造的风向标'
                },
                {
                    id: 'china-industrial',
                    title: '中国国际工业博览会',
                    location: '上海国家会展中心',
                    date: '2024.09.19-09.23',
                    imageClass: 'milan-large-bg',
                    icon: '🤖',
                    reason: '亚洲最具影响力的工业展，展示最新制造技术'
                }
            ],
            thailand_industrial: [
                {
                    id: 'metalex-thailand',
                    title: 'METALEX 泰国金属加工展',
                    location: '泰国曼谷BITEC展览中心',
                    date: '2024.11.20-11.23',
                    imageClass: 'hannover-bg',
                    icon: '⚙️',
                    reason: '东南亚最大的金属加工和机械展会，泰国工业制造的风向标'
                },
                {
                    id: 'manufacturing-expo-thailand',
                    title: '泰国国际制造技术展',
                    location: '泰国曼谷Impact展览中心',
                    date: '2024.06.19-06.22',
                    imageClass: 'ces-bg',
                    icon: '🏭',
                    reason: '泰国最权威的制造技术展，聚焦自动化和智能制造'
                },
                {
                    id: 'thailand-industry-expo',
                    title: '泰国工业博览会',
                    location: '泰国曼谷Queen Sirikit国际会议中心',
                    date: '2024.05.15-05.18',
                    imageClass: 'basel-bg',
                    icon: '🔧',
                    reason: '泰国本土最具影响力的工业展，展示泰国4.0政策下的工业发展'
                },
                {
                    id: 'asean-machinery-thailand',
                    title: '东盟机械设备展（泰国）',
                    location: '泰国曼谷Impact展览中心',
                    date: '2024.10.08-10.11',
                    imageClass: 'milan-bg',
                    icon: '🛠️',
                    reason: '东盟地区重要的机械设备展，连接泰国与东盟市场的桥梁'
                }
            ],
            tech: [
                {
                    id: 'ces',
                    title: 'CES 2025',
                    location: '美国拉斯维加斯',
                    date: '2025.01.07-01.10',
                    imageClass: 'ces-bg',
                    icon: '💻',
                    reason: '全球最大的消费电子展，科技创新的风向标'
                },
                {
                    id: 'mwc',
                    title: '世界移动通信大会',
                    location: '西班牙巴塞罗那',
                    date: '2024.02.26-02.29',
                    imageClass: 'basel-large-bg',
                    icon: '📱',
                    reason: '移动通信技术的顶级盛会，5G和物联网前沿'
                }
            ],
            automotive: [
                {
                    id: 'detroit-auto',
                    title: '底特律车展',
                    location: '美国底特律',
                    date: '2024.09.14-09.22',
                    imageClass: 'hannover-bg',
                    icon: '🚗',
                    reason: '北美最重要的汽车展，新能源汽车技术展示'
                }
            ]
        };

        // 智能分析用户需求
        let category = 'tech'; // 默认
        let exhibitions = [];
        let responseText = '';

        if (question.includes('2025年最热展会-CES') || question.includes('CES 展') || question.includes('trend') || question.includes('趋势分析')) {
            // 趋势分析 - 重点推荐CES
            exhibitions = [
                {
                    id: 'ces-2025',
                    title: '国际消费电子展 CES 2025',
                    location: '美国拉斯维加斯会展中心',
                    date: '2025.01.07-01.10',
                    imageClass: 'ces-bg',
                    icon: '💻',
                    reason: '🔥 热门搜索第一：全球科技风向标，AI革命的最前沿'
                }
            ];
            responseText = `📈 **展会搜索趋势实时报告**

🔥 **当前最热门搜索展会**：

**🥇 第一名：CES 消费电子展**
- 搜索热度：⬆️ 456% 
- 关注焦点：AI、自动驾驶、元宇宙
- 搜索用户：科技企业、投资机构、媒体

💡 **为什么CES这么火？**
✅ **AI爆发年**：2025年将是AI技术全面商业化元年
✅ **科技巨头齐聚**：苹果、谷歌、微软重磅参展
✅ **投资风口**：新兴科技公司展示突破性产品
✅ **媒体聚焦**：全球3000+媒体现场报道

🎯 **CES 2025亮点预测**：
• 生成式AI应用大爆发
• 自动驾驶L4级商业化
• XR/VR新一代产品发布
• 可持续科技解决方案

🌟 **小查推荐**：CES不仅是展会，更是科技趋势的风向标。想了解未来3-5年的科技发展方向，CES是必去的展会！`;
        } else if (question.includes('泰国') && (question.includes('工业') || question.includes('制造'))) {
            // 泰国工业展
            category = 'thailand_industrial';
            exhibitions = exhibitionsDB.thailand_industrial;
            responseText = `🇹🇭 **泰国工业展会专业分析**

🎯 **泰国工业4.0政策机遇**：
泰国正在大力推进"泰国4.0"国家战略，重点发展智能制造、数字经济和创新产业。这为中国企业在泰国市场带来了巨大商机。

🏭 **泰国工业展会特色**：
• **地理优势**：东盟门户，辐射6亿人口市场
• **政策支持**：泰国4.0战略，大力引进先进制造技术
• **成本优势**：参展成本比欧美展会低30-50%
• **语言友好**：华人群体庞大，沟通便利

💼 **商务建议**：
1. **METALEX**是必参展会 - 东南亚最大金属加工展
2. **制造技术展**聚焦自动化 - 与泰国4.0政策高度匹配
3. **最佳参展时间**：11月（METALEX）和6月（制造技术展）

🌟 **市场洞察**：泰国制造业正处于转型升级关键期，对智能制造设备需求旺盛，建议重点关注：`;
        } else if (question.includes('工业') || question.includes('制造') || question.includes('机械')) {
            category = 'industrial';
            exhibitions = exhibitionsDB.industrial;
            if (isDeepThinking) {
                responseText = `🧠 经过深度分析您的需求，我发现您对工业制造领域特别感兴趣。

基于当前全球制造业趋势和您的背景，我为您精心筛选了以下展会：

💡 **推荐策略**：
1. 优先参加汉诺威工博会 - 这是全球工业4.0的风向标
2. 关注中国工博会 - 了解亚洲制造业最新动态
3. 建议预算分配：国际展60%，国内展40%

🎯 **深度分析结果**：这些展会将为您提供最新的智能制造技术洞察和商业机会。`;
            } else {
                responseText = `基于您对工业制造的兴趣，我为您推荐以下展会：

这些都是工业制造领域的顶级展会，可以了解最新的智能制造和工业4.0技术。`;
            }
        } else if (question.includes('科技') || question.includes('电子') || question.includes('AI') || question.includes('人工智能')) {
            category = 'tech';
            exhibitions = exhibitionsDB.tech;
            if (isDeepThinking) {
                responseText = `🧠 深度分析显示您对科技创新领域有浓厚兴趣。

结合当前AI和科技发展趋势，我为您制定了专业的参展策略：

💡 **智能推荐**：
1. CES是必参展会 - 全球科技趋势的风向标
2. MWC关注移动技术 - 5G和物联网的最新发展
3. 参展时机：CES在年初，适合了解全年趋势

🎯 **深度洞察**：科技类展会节奏快，建议您重点关注AI、物联网和新兴技术展区。`;
            } else {
                responseText = `根据您对科技创新的关注，推荐以下展会：

这些展会将展示最新的AI技术、物联网和消费电子产品。`;
            }
        } else if (question.includes('汽车') || question.includes('交通') || question.includes('新能源')) {
            category = 'automotive';
            exhibitions = exhibitionsDB.automotive;
            responseText = isDeepThinking ? 
                `🧠 深度分析汽车行业趋势，新能源和智能汽车是未来方向。底特律车展是了解北美汽车市场的最佳选择，建议重点关注电动化和自动驾驶技术展区。` :
                `汽车行业正在快速变革，推荐您关注这个重要展会，了解新能源汽车的最新发展。`;
        } else {
            // 通用推荐
            exhibitions = [...exhibitionsDB.industrial.slice(0,1), ...exhibitionsDB.tech.slice(0,1)];
            responseText = isDeepThinking ?
                `🧠 经过深度思考，我分析了您的问题并为您推荐最具价值的展会。这些展会覆盖了当前最热门的技术领域，建议您根据自己的具体需求进一步筛选。` :
                `根据您的询问，我为您推荐一些优质的展会选择：`;
        }

        return {
            text: responseText,
            exhibitions: exhibitions
        };
    }

    function generateAIResponse(question) {
        const responses = {
            '推荐一些适合我的工业展会': '基于您对工业制造和科技创新的兴趣，我为您推荐：\n\n🏭 汉诺威工业博览会 (96%匹配)\n- 时间：2024.04.22-04.26\n- 地点：德国汉诺威\n- 亮点：工业4.0最新技术\n\n💻 慕尼黑电子展 (85%匹配)\n- 时间：2024.11.12-11.15\n- 地点：德国慕尼黑\n- 亮点：嵌入式技术与物联网',
            
            '汉诺威工博会值得参加吗？': '汉诺威工业博览会绝对值得参加！原因如下：\n\n✅ 全球最大工业展会，权威性极高\n✅ 96%符合您的兴趣领域\n✅ 可接触最新工业4.0技术\n✅ networking机会丰富\n✅ ROI预期：★★★★★\n\n建议提前3个月预订展位和酒店。',
            
            '2024年下半年有哪些重要展会？': '2024下半年重要国际展会推荐：\n\n🇩🇪 慕尼黑电子展 (11月)\n🇯🇵 东京工业展 (10月) \n🇺🇸 芝加哥制造技术展 (9月)\n🇨🇳 上海工博会 (11月)\n🇫🇷 巴黎航空展预热活动 (12月)\n\n基于您的兴趣，最推荐前3个。',
            
            '如何制定参展计划？': '制定参展计划的AI建议：\n\n📋 第一步：目标设定\n- 明确参展目的（学习/采购/networking）\n- 设定具体KPI指标\n\n📅 第二步：时间规划\n- 提前6个月开始准备\n- 预留展后跟进时间\n\n💰 第三步：预算分配\n- 展位费用：40%\n- 差旅住宿：30%\n- 营销物料：20%\n- 应急资金：10%\n\n🎯 需要详细的个性化计划吗？'
        };

        return responses[question] || `关于"${question}"的问题很有趣！作为您的AI展会顾问，我建议：\n\n🤖 基于您的兴趣领域分析，这个问题与工业制造和科技创新相关。我正在为您搜索最新的展会信息和行业趋势...\n\n💡 您可以尝试问我：\n- 具体展会的详细信息\n- 行业趋势分析\n- 参展策略建议\n- 展会ROI评估`;
    }

    // 搜索功能
    const searchInput = document.getElementById('search-input');
    const searchBtn = document.querySelector('.search-btn');

    searchBtn.addEventListener('click', function() {
        performSearch();
    });

    searchInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            performSearch();
        }
    });

    function performSearch() {
        const searchTerm = searchInput.value.trim();
        if (searchTerm) {
            // AI增强搜索提示
            addMessage(`我想搜索："${searchTerm}"`, 'user');
            setTimeout(() => {
                const aiSearchResponse = `🔍 AI搜索结果分析：\n\n基于关键词"${searchTerm}"，我为您找到以下相关展会：\n\n• 相关度最高的3个展会\n• 匹配您兴趣的展商信息\n• 同类展会对比分析\n\n💡 建议：点击具体展会可查看详细的AI分析报告。`;
                addMessage(aiSearchResponse, 'ai');
            }, 1500);
            aiChatOverlay.classList.add('active');
        }
    }

    // 超市风格分类导航
    const categoryNavItems = document.querySelectorAll('.category-nav .category-item');
    const categoryTitle = document.getElementById('category-title');
    
    categoryNavItems.forEach(item => {
        item.addEventListener('click', function() {
            // 移除所有active类
            categoryNavItems.forEach(nav => nav.classList.remove('active'));
            // 添加active类到当前选中项
            this.classList.add('active');
            
            const categoryName = this.querySelector('span').textContent;
            const categoryData = this.getAttribute('data-category');
            
            // 更新标题
            categoryTitle.textContent = categoryName;
            
            // 更新展会内容
            updateExhibitionContent(categoryData);
        });
    });

    // 展会卡片点击事件处理
    document.addEventListener('click', function(e) {
        // 内联展会卡片点击
        const exhibitionCardInline = e.target.closest('.exhibition-card-inline');
        if (exhibitionCardInline) {
            const exhibitionId = exhibitionCardInline.getAttribute('data-exhibition-id');
            const exhibition = currentRecommendations.find(ex => ex.id === exhibitionId);
            if (exhibition) {
                alert(`正在跳转到展会详情页: ${exhibition.title}\n\n在实际应用中，这里会导航到对应的展会详情页面。`);
            }
            return;
        }
        
        // 原有的展会卡片点击处理（保留兼容性）
        const exhibitionCard = e.target.closest('.exhibition-card-chat');
        if (exhibitionCard) {
            const exhibitionId = exhibitionCard.getAttribute('data-exhibition-id');
            const exhibition = currentRecommendations.find(ex => ex.id === exhibitionId);
            if (exhibition) {
                alert(`正在跳转到展会详情页: ${exhibition.title}\n\n在实际应用中，这里会导航到对应的展会详情页面。`);
            }
        }
    });

    function updateExhibitionContent(category) {
        const exhibitionGrid = document.querySelector('.exhibition-grid-marketplace');
        
        // 模拟不同分类的展会数据
        const categoryData = {
            'smart-recommend': [
                {
                    title: '汉诺威工业博览会 HANNOVER MESSE',
                    location: '德国汉诺威展览中心',
                    date: '2024.04.22-04.26',
                    desc: '全球最大的工业展会，工业4.0、智能制造的风向标',
                    tags: ['工业4.0', '智能制造'],
                    imageClass: 'hannover-large-bg',
                    icon: '🏭',
                    imageText: '汉诺威工博会',
                    badge: '🎯 智能推荐'
                },
                {
                    title: '国际消费电子展 CES 2025',
                    location: '美国拉斯维加斯会展中心',
                    date: '2025.01.07-01.10',
                    desc: '全球最具影响力的消费电子展，展示最新科技趋势',
                    tags: ['消费电子', 'AI技术'],
                    imageClass: 'ces-large-bg',
                    icon: '💻',
                    imageText: 'CES',
                    badge: '🎯 智能推荐'
                }
            ],
            'industrial': [
                {
                    title: '汉诺威工业博览会',
                    location: '德国汉诺威',
                    date: '2024.04.22-04.26',
                    desc: '全球最大的工业展会',
                    tags: ['工业4.0', '自动化'],
                    imageClass: 'hannover-large-bg',
                    icon: '🏭',
                    imageText: '工业展',
                    badge: null
                },
                {
                    title: '中国国际工业博览会',
                    location: '上海国际展览中心',
                    date: '2024.09.19-09.23',
                    desc: '亚洲最具影响力的工业展',
                    tags: ['智能制造', '机器人'],
                    imageClass: 'milan-large-bg',
                    icon: '🤖',
                    imageText: '上海工博会',
                    badge: null
                }
            ],
            'tech': [
                {
                    title: 'CES 2025',
                    location: '美国拉斯维加斯',
                    date: '2025.01.07-01.10',
                    desc: '全球最大的消费电子展',
                    tags: ['AI', '物联网'],
                    imageClass: 'ces-large-bg',
                    icon: '💻',
                    imageText: 'CES',
                    badge: null
                },
                {
                    title: '世界移动通信大会',
                    location: '西班牙巴塞罗那',
                    date: '2024.02.26-02.29',
                    desc: '移动通信技术盛会',
                    tags: ['5G', '移动技术'],
                    imageClass: 'basel-large-bg',
                    icon: '📱',
                    imageText: 'MWC',
                    badge: null
                }
            ]
        };

        const exhibitions = categoryData[category] || categoryData['smart-recommend'];
        
        exhibitionGrid.innerHTML = exhibitions.map(exhibition => `
            <div class="exhibition-card-marketplace">
                <div class="exhibition-image ${exhibition.imageClass}">
                    <div class="image-placeholder-large">
                        <span class="image-icon-large">${exhibition.icon}</span>
                        <span class="image-text-large">${exhibition.imageText}</span>
                    </div>
                    <div class="exhibition-status upcoming">即将开始</div>
                    ${exhibition.badge ? `<div class="recommend-badge">${exhibition.badge}</div>` : ''}
                </div>
                <div class="exhibition-details">
                    <h3>${exhibition.title}</h3>
                    <p class="exhibition-location">📍 ${exhibition.location}</p>
                    <p class="exhibition-date">📅 ${exhibition.date}</p>
                    <p class="exhibition-desc">${exhibition.desc}</p>
                    <div class="exhibition-tags">
                        ${exhibition.tags.map(tag => `<span class="tag">${tag}</span>`).join('')}
                    </div>
                </div>
            </div>
        `).join('');
    }

    // AI智能筛选按钮
    const aiSmartFilter = document.getElementById('ai-smart-filter');
    if (aiSmartFilter) {
        aiSmartFilter.addEventListener('click', function() {
            aiChatOverlay.classList.add('active');
            addMessage('请帮我智能筛选最适合的展会', 'user');
            
            setTimeout(() => {
                const smartFilterResponse = `🤖 AI智能筛选完成！\n\n基于您的画像分析：\n• 关注领域：工业制造、科技创新\n• 参展经验：中高级\n• 预算范围：中等偏上\n• 地域偏好：欧美为主\n\n🎯 为您精选3个展会：\n\n1️⃣ 汉诺威工博会 (96%匹配)\n- ROI预期：⭐⭐⭐⭐⭐\n- 推荐指数：必参加\n\n2️⃣ 慕尼黑电子展 (89%匹配)\n- ROI预期：⭐⭐⭐⭐\n- 推荐指数：强烈推荐\n\n3️⃣ 芝加哥制造展 (82%匹配)\n- ROI预期：⭐⭐⭐⭐\n- 推荐指数：值得考虑\n\n📋 要我为您生成详细的参展计划吗？`;
                addMessage(smartFilterResponse, 'ai');
            }, 2000);
        });
    }

    // 自定义兴趣按钮
    const customizeBtn = document.getElementById('customize-interests');
    if (customizeBtn) {
        customizeBtn.addEventListener('click', function() {
            aiChatOverlay.classList.add('active');
            addMessage('我想自定义我的兴趣领域', 'user');
            
            setTimeout(() => {
                const customizeResponse = `🎯 兴趣领域自定义：\n\n当前设置：\n✅ 工业制造 (权重: 40%)\n✅ 科技创新 (权重: 35%)\n\n🔧 您可以调整：\n• 添加新的兴趣领域\n• 调整各领域权重\n• 设置地域偏好\n• 选择展会规模偏好\n\n💡 推荐添加：\n🤖 人工智能 (与您现有兴趣匹配度90%)\n🚗 新能源汽车 (匹配度75%)\n🏗️ 智能建造 (匹配度70%)\n\n📝 告诉我您想要调整哪些设置？`;
                addMessage(customizeResponse, 'ai');
            }, 1500);
        });
    }

    // 展会卡片点击事件
    const exhibitionCards = document.querySelectorAll('.exhibition-card, .exhibition-item');
    exhibitionCards.forEach(card => {
        card.addEventListener('click', function() {
            const exhibitionTitle = this.querySelector('h3').textContent;
            alert(`查看展会详情: ${exhibitionTitle}\n功能开发中...`);
        });
    });

    // 菜单项点击事件
    const menuItems = document.querySelectorAll('.menu-item');
    menuItems.forEach(item => {
        item.addEventListener('click', function() {
            const menuText = this.querySelector('span').textContent;
            alert(`点击了: ${menuText}\n功能开发中...`);
        });
    });



    // 模拟数据加载
    function loadMockData() {
        // 模拟展会数据
        const mockExhibitions = [
            {
                title: '2024中国国际工业博览会',
                location: '上海新国际博览中心',
                date: '2024.03.15-03.18',
                status: 'active',
                category: '工业制造',
                description: '亚洲最大的工业展会，汇聚全球顶尖制造企业'
            },
            {
                title: '2024北京国际汽车展览会',
                location: '中国国际展览中心',
                date: '2024.04.25-05.04',
                status: 'upcoming',
                category: '汽车交通',
                description: '中国最具影响力的汽车展会，展示最新汽车技术'
            },
            {
                title: '2024广州国际家具博览会',
                location: '广州国际会展中心',
                date: '2024.05.10-05.13',
                status: 'upcoming',
                category: '家居建材',
                description: '亚洲最大的家具展会，展示最新家居设计'
            }
        ];

        console.log('展会数据已加载:', mockExhibitions);
    }

    // 初始化
    loadMockData();

    // 添加一些交互效果
    function addHoverEffects() {
        // 为可点击元素添加hover效果
        const clickableElements = document.querySelectorAll('.exhibition-card, .exhibition-item, .category-item, .menu-item');
        
        clickableElements.forEach(element => {
            element.style.cursor = 'pointer';
        });
    }

    addHoverEffects();

    // 模拟网络请求
    function simulateApiCall(endpoint, data) {
        return new Promise((resolve) => {
            setTimeout(() => {
                console.log(`API调用: ${endpoint}`, data);
                resolve({ success: true, data: data });
            }, 500);
        });
    }

    // 示例API调用
    async function fetchExhibitions() {
        try {
            const result = await simulateApiCall('/api/exhibitions', { page: 1, limit: 10 });
            console.log('获取展会数据成功:', result);
        } catch (error) {
            console.error('获取展会数据失败:', error);
        }
    }

    // 页面加载完成后获取数据
    fetchExhibitions();

    // 添加下拉刷新功能（模拟）
    let startY = 0;
    let currentY = 0;
    let isRefreshing = false;

    document.addEventListener('touchstart', function(e) {
        startY = e.touches[0].clientY;
    });

    document.addEventListener('touchmove', function(e) {
        currentY = e.touches[0].clientY;
        const diff = currentY - startY;
        
        // 在推荐页面顶部下拉时显示刷新提示
        if (diff > 50 && window.scrollY === 0 && !isRefreshing) {
            console.log('下拉刷新触发');
            isRefreshing = true;
            
            // 模拟刷新
            setTimeout(() => {
                console.log('刷新完成');
                isRefreshing = false;
            }, 1000);
        }
    });

    // 添加无限滚动功能（模拟）
    window.addEventListener('scroll', function() {
        const scrollTop = window.scrollY;
        const windowHeight = window.innerHeight;
        const documentHeight = document.documentElement.scrollHeight;
        
        if (scrollTop + windowHeight >= documentHeight - 100) {
            console.log('触发无限滚动加载');
            // 这里可以添加加载更多数据的逻辑
        }
    });

    // 添加键盘导航支持
    document.addEventListener('keydown', function(e) {
        switch(e.key) {
            case 'ArrowLeft':
                // 切换到上一个tab
                const currentActiveTab = document.querySelector('.nav-item.active');
                const prevTab = currentActiveTab.previousElementSibling;
                if (prevTab && prevTab.classList.contains('nav-item')) {
                    prevTab.click();
                }
                break;
            case 'ArrowRight':
                // 切换到下一个tab
                const nextTab = currentActiveTab.nextElementSibling;
                if (nextTab && nextTab.classList.contains('nav-item')) {
                    nextTab.click();
                }
                break;
        }
    });

    // 添加性能监控
    function monitorPerformance() {
        const loadTime = performance.now();
        console.log(`页面加载时间: ${loadTime.toFixed(2)}ms`);
        
        // 监控内存使用
        if (performance.memory) {
            console.log('内存使用情况:', {
                used: Math.round(performance.memory.usedJSHeapSize / 1024 / 1024) + 'MB',
                total: Math.round(performance.memory.totalJSHeapSize / 1024 / 1024) + 'MB'
            });
        }
    }

    monitorPerformance();

    // 添加错误处理
    window.addEventListener('error', function(e) {
        console.error('页面错误:', e.error);
    });

    // 添加页面可见性变化监听
    document.addEventListener('visibilitychange', function() {
        if (document.hidden) {
            console.log('页面进入后台');
        } else {
            console.log('页面回到前台');
        }
    });

    // 移动端筛选功能
    const filterTabs = document.querySelectorAll('.filter-tab');
    const moreFiltersBtn = document.getElementById('more-filters-btn');
    const filterModal = document.getElementById('filter-modal');
    const filterCloseBtn = document.getElementById('filter-close-btn');
    const filterOptions = document.querySelectorAll('.filter-option');
    const filterResetBtn = document.querySelector('.filter-reset-btn');
    const filterConfirmBtn = document.querySelector('.filter-confirm-btn');
    
    // 排序功能
    const sortTriggerBtn = document.getElementById('sort-trigger-btn');
    const sortMenuOverlay = document.getElementById('sort-menu-overlay');
    const sortCloseBtn = document.getElementById('sort-close-btn');
    const sortOptions = document.querySelectorAll('.sort-option');
    const currentSortText = document.getElementById('current-sort-text');

    // 当前筛选状态
    let currentFilters = {
        industry: '',
        country: '',
        sort: 'smart'
    };

    // 快速筛选标签点击
    filterTabs.forEach(tab => {
        tab.addEventListener('click', function() {
            // 更新激活状态
            filterTabs.forEach(t => t.classList.remove('active'));
            this.classList.add('active');
            
            // 应用筛选
            const filterValue = this.dataset.filter;
            currentFilters.industry = filterValue === 'all' ? '' : filterValue;
            applyFilters();
        });
    });

    // 更多筛选按钮
    if (moreFiltersBtn) {
        moreFiltersBtn.addEventListener('click', function() {
            filterModal.style.display = 'flex';
            document.body.style.overflow = 'hidden';
        });
    }

    // 关闭筛选弹窗
    if (filterCloseBtn) {
        filterCloseBtn.addEventListener('click', closeFilterModal);
    }

    // 点击背景关闭弹窗
    if (filterModal) {
        filterModal.addEventListener('click', function(e) {
            if (e.target === filterModal) {
                closeFilterModal();
            }
        });
    }

    // 筛选选项点击
    filterOptions.forEach(option => {
        option.addEventListener('click', function() {
            const type = this.dataset.type;
            const value = this.dataset.value;
            
            // 更新同类型选项的激活状态
            document.querySelectorAll(`[data-type="${type}"]`).forEach(opt => {
                opt.classList.remove('active');
            });
            this.classList.add('active');
            
            // 更新筛选状态
            currentFilters[type] = value;
        });
    });

    // 重置筛选
    if (filterResetBtn) {
        filterResetBtn.addEventListener('click', function() {
            currentFilters = { industry: '', country: '', sort: 'smart' };
            
            // 重置所有选项
            filterOptions.forEach(option => {
                option.classList.remove('active');
                if (option.dataset.value === '') {
                    option.classList.add('active');
                }
            });
            
            // 重置快速筛选标签
            filterTabs.forEach(tab => {
                tab.classList.remove('active');
                if (tab.dataset.filter === 'all') {
                    tab.classList.add('active');
                }
            });
        });
    }

    // 确认筛选
    if (filterConfirmBtn) {
        filterConfirmBtn.addEventListener('click', function() {
            applyFilters();
            closeFilterModal();
        });
    }

    function closeFilterModal() {
        if (filterModal) {
            filterModal.style.display = 'none';
            document.body.style.overflow = '';
        }
    }

    // 排序功能事件监听
    if (sortTriggerBtn) {
        sortTriggerBtn.addEventListener('click', function() {
            sortMenuOverlay.style.display = 'flex';
            sortTriggerBtn.classList.add('active');
            document.body.style.overflow = 'hidden';
        });
    }

    if (sortCloseBtn) {
        sortCloseBtn.addEventListener('click', closeSortMenu);
    }

    if (sortMenuOverlay) {
        sortMenuOverlay.addEventListener('click', function(e) {
            if (e.target === sortMenuOverlay) {
                closeSortMenu();
            }
        });
    }

    // 排序选项点击
    sortOptions.forEach(option => {
        option.addEventListener('click', function() {
            // 更新激活状态
            sortOptions.forEach(opt => opt.classList.remove('active'));
            this.classList.add('active');
            
            // 更新排序文本
            const sortType = this.dataset.sort;
            const sortTextMap = {
                'smart': '推荐',
                'time': '时间',
                'popularity': '热度'
            };
            
            if (currentSortText) {
                currentSortText.textContent = sortTextMap[sortType] || '推荐';
            }
            
            // 更新筛选状态
            currentFilters.sort = sortType;
            
            // 应用排序
            applyFilters();
            closeSortMenu();
        });
    });

    function closeSortMenu() {
        if (sortMenuOverlay) {
            sortMenuOverlay.style.display = 'none';
            document.body.style.overflow = '';
        }
        if (sortTriggerBtn) {
            sortTriggerBtn.classList.remove('active');
        }
    }

    // 应用筛选功能
    function applyFilters() {
        console.log('应用筛选:', currentFilters);
        
        // 模拟筛选结果
        const mockResults = generateFilteredResults(currentFilters.industry, currentFilters.country, '');
        updateExhibitionList(mockResults);
        
        // 应用排序
        if (currentFilters.sort) {
            setTimeout(() => applySorting(currentFilters.sort), 100);
        }
    }

    // 初始化展会列表
    function initializeExhibitionList() {
        const mockResults = generateFilteredResults('', '', '');
        updateExhibitionList(mockResults);
    }



    // 应用排序功能
    function applySorting(sortType) {
        console.log('应用排序:', sortType);
        
        const exhibitionGrid = document.querySelector('.exhibition-grid-marketplace');
        const cards = Array.from(exhibitionGrid.children);
        
        // 根据排序类型排序
        switch(sortType) {
            case 'smart':
                // 智能排序（默认）
                cards.sort((a, b) => {
                    const aHasRecommend = a.querySelector('.recommend-badge') !== null;
                    const bHasRecommend = b.querySelector('.recommend-badge') !== null;
                    return bHasRecommend - aHasRecommend;
                });
                break;
            case 'time':
                // 时间排序
                cards.sort((a, b) => {
                    const aDate = new Date(a.querySelector('.exhibition-date').textContent.replace('📅 ', ''));
                    const bDate = new Date(b.querySelector('.exhibition-date').textContent.replace('📅 ', ''));
                    return aDate - bDate;
                });
                break;
            case 'popularity':
                // 热度排序（模拟）
                cards.sort(() => Math.random() - 0.5);
                break;
        }
        
        // 重新排列卡片
        cards.forEach(card => exhibitionGrid.appendChild(card));
    }

    // 生成筛选结果（模拟）
    function generateFilteredResults(industry, country, year) {
        const allExhibitions = [
            {
                title: '汉诺威工业博览会',
                location: '德国·汉诺威',
                date: '2024.04.22-04.26',
                scale: '超大型',
                cycle: '年度',
                highlight: '🎯 智能推荐：工业4.0领域全球顶级展会',
                industry: 'industrial',
                country: 'germany',
                year: '2024'
            },
            {
                title: '国际消费电子展 CES',
                location: '美国·拉斯维加斯',
                date: '2025.01.07-01.10',
                scale: '超大型',
                cycle: '年度',
                highlight: '🎯 智能推荐：全球科技风向标展会',
                industry: 'tech',
                country: 'usa',
                year: '2025'
            },
            {
                title: '上海国际汽车工业展览会',
                location: '中国·上海',
                date: '2024.11.15-11.20',
                scale: '大型',
                cycle: '两年一届',
                highlight: '亚洲最大汽车展，新能源技术聚焦',
                industry: 'automotive',
                country: 'china',
                year: '2024'
            },
            {
                title: '巴塞尔世界钟表珠宝展',
                location: '瑞士·巴塞尔',
                date: '2024.04.30-05.05',
                scale: '中型',
                cycle: '年度',
                highlight: '全球最顶级钟表珠宝展会',
                industry: 'fashion',
                country: 'switzerland',
                year: '2024'
            },
            {
                title: '米兰国际家具展',
                location: '意大利·米兰',
                date: '2024.04.16-04.21',
                scale: '大型',
                cycle: '年度',
                highlight: '全球家具设计风向标展会',
                industry: 'construction',
                country: 'italy',
                year: '2024'
            },
            {
                title: '德国科隆国际食品技术博览会',
                location: '德国·科隆',
                date: '2025.03.20-03.23',
                scale: '大型',
                cycle: '三年一届',
                highlight: '欧洲食品技术创新展示平台',
                industry: 'food',
                country: 'germany',
                year: '2025'
            },
            {
                title: '迪拜国际医疗设备展',
                location: '阿联酋·迪拜',
                date: '2024.10.14-10.17',
                scale: '中型',
                cycle: '年度',
                highlight: '中东最大医疗设备展会',
                industry: 'medical',
                country: 'uae',
                year: '2024'
            },
            {
                title: '慕尼黑电子展',
                location: '德国·慕尼黑',
                date: '2024.11.12-11.15',
                scale: '大型',
                cycle: '两年一届',
                highlight: '欧洲电子元器件顶级展会',
                industry: 'tech',
                country: 'germany',
                year: '2024'
            }
        ];

        // 应用筛选条件
        return allExhibitions.filter(exhibition => {
            const industryMatch = !industry || exhibition.industry === industry;
            const countryMatch = !country || exhibition.country === country;
            const yearMatch = !year || exhibition.year === year;
            return industryMatch && countryMatch && yearMatch;
        });
    }

    // 更新展会列表
    function updateExhibitionList(exhibitions) {
        const exhibitionGrid = document.querySelector('.exhibition-grid-marketplace');
        
        exhibitionGrid.innerHTML = exhibitions.map(exhibition => `
            <div class="exhibition-card-marketplace" onclick="openExhibitionDetail('${exhibition.id || 'default'}')">
                <div class="exhibition-details">
                    <h3 class="exhibition-title">${exhibition.title}</h3>
                    <div class="exhibition-meta">
                        <div class="exhibition-meta-row">
                            <span class="meta-label">时间</span>
                            <span class="meta-value">${exhibition.date}</span>
                        </div>
                        <div class="exhibition-meta-row">
                            <span class="meta-label">地点</span>
                            <span class="meta-value">${exhibition.location}</span>
                        </div>
                        <div class="exhibition-meta-row">
                            <span class="meta-label">规模</span>
                            <span class="meta-value">${exhibition.scale || '大型'}</span>
                        </div>
                        <div class="exhibition-meta-row">
                            <span class="meta-label">周期</span>
                            <span class="meta-value">${exhibition.cycle || '年度'}</span>
                        </div>
                    </div>
                    ${exhibition.highlight ? `
                    <div class="exhibition-highlight">
                        <div class="highlight-text">${exhibition.highlight}</div>
                    </div>
                    ` : ''}
                </div>
            </div>
        `).join('');
    }



    console.log('展会资讯平台初始化完成');
}); 