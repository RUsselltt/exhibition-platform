// 展会详情页 JavaScript

document.addEventListener('DOMContentLoaded', function() {
    // DOM 元素
    const favoriteBtn = document.querySelector('.favorite-btn');
    const shareBtn = document.querySelector('.share-btn');
    const addCalendarBtn = document.getElementById('add-calendar');
    const bookBoothBtn = document.getElementById('book-booth');

    // 收藏功能
    favoriteBtn.addEventListener('click', function() {
        this.classList.toggle('active');
        const heart = this.querySelector('.heart');
        
        if (this.classList.contains('active')) {
            heart.textContent = '❤️';
            showToast('已添加到收藏');
        } else {
            heart.textContent = '🤍';
            showToast('已取消收藏');
        }
    });

    // 分享功能
    shareBtn.addEventListener('click', function() {
        if (navigator.share) {
            navigator.share({
                title: '汉诺威工业博览会 - 展查查',
                text: '全球最大的工业技术博览会，工业4.0的风向标',
                url: window.location.href
            }).catch(err => {
                console.log('分享失败:', err);
                fallbackShare();
            });
        } else {
            fallbackShare();
        }
    });

    // 分享回退方案
    function fallbackShare() {
        if (navigator.clipboard) {
            navigator.clipboard.writeText(window.location.href).then(() => {
                showToast('链接已复制到剪贴板');
            });
        } else {
            showToast('请手动复制链接分享');
        }
    }

    // 添加到日历
    addCalendarBtn.addEventListener('click', function() {
        const startDate = '20240422T090000Z';
        const endDate = '20240426T180000Z';
        const title = '汉诺威工业博览会';
        const location = '德国汉诺威展览中心';
        const details = '全球最大的工业技术博览会，展示最新的工业4.0技术和智能制造解决方案';

        const calendarUrl = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(title)}&dates=${startDate}/${endDate}&location=${encodeURIComponent(location)}&details=${encodeURIComponent(details)}`;
        
        window.open(calendarUrl, '_blank');
        showToast('正在打开日历应用...');
    });

    // 预订展位
    bookBoothBtn.addEventListener('click', function() {
        showConfirmDialog();
    });

    // 显示确认对话框
    function showConfirmDialog() {
        const dialog = document.createElement('div');
        dialog.className = 'confirm-dialog';
        dialog.innerHTML = `
            <div class="confirm-content">
                <h3>预订展位</h3>
                <p>您即将跳转到官方预订页面</p>
                <div class="confirm-actions">
                    <button class="confirm-btn cancel">取消</button>
                    <button class="confirm-btn confirm">确认</button>
                </div>
            </div>
        `;

        document.body.appendChild(dialog);

        // 添加样式
        const style = document.createElement('style');
        style.textContent = `
            .confirm-dialog {
                position: fixed;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                background: rgba(0, 0, 0, 0.5);
                display: flex;
                align-items: center;
                justify-content: center;
                z-index: 1000;
                animation: fadeIn 0.2s ease;
            }
            
            .confirm-content {
                background: white;
                border-radius: 16px;
                padding: 24px;
                margin: 0 20px;
                max-width: 320px;
                width: 100%;
                animation: slideUp 0.3s ease;
            }
            
            .confirm-content h3 {
                margin: 0 0 12px 0;
                font-size: 18px;
                font-weight: 600;
                color: #111827;
            }
            
            .confirm-content p {
                margin: 0 0 20px 0;
                font-size: 14px;
                color: #6b7280;
                line-height: 1.5;
            }
            
            .confirm-actions {
                display: flex;
                gap: 12px;
            }
            
            .confirm-btn {
                flex: 1;
                padding: 12px;
                border: none;
                border-radius: 8px;
                font-size: 14px;
                font-weight: 600;
                cursor: pointer;
                transition: all 0.2s ease;
            }
            
            .confirm-btn.cancel {
                background: #f1f5f9;
                color: #374151;
            }
            
            .confirm-btn.confirm {
                background: #667eea;
                color: white;
            }
            
            @keyframes fadeIn {
                from { opacity: 0; }
                to { opacity: 1; }
            }
            
            @keyframes slideUp {
                from { transform: translateY(20px); opacity: 0; }
                to { transform: translateY(0); opacity: 1; }
            }
        `;
        document.head.appendChild(style);

        // 事件处理
        const cancelBtn = dialog.querySelector('.cancel');
        const confirmBtn = dialog.querySelector('.confirm');

        cancelBtn.addEventListener('click', () => {
            document.body.removeChild(dialog);
            document.head.removeChild(style);
        });

        confirmBtn.addEventListener('click', () => {
            window.open('https://www.hannovermesse.de/exhibitor-portal', '_blank');
            document.body.removeChild(dialog);
            document.head.removeChild(style);
            showToast('正在跳转到官方预订页面...');
        });

        // 点击背景关闭
        dialog.addEventListener('click', (e) => {
            if (e.target === dialog) {
                document.body.removeChild(dialog);
                document.head.removeChild(style);
            }
        });
    }

    // 显示提示消息
    function showToast(message) {
        // 移除现有的 toast
        const existingToast = document.querySelector('.toast');
        if (existingToast) {
            existingToast.remove();
        }

        const toast = document.createElement('div');
        toast.className = 'toast';
        toast.textContent = message;

        // 添加样式
        const style = document.createElement('style');
        style.textContent = `
            .toast {
                position: fixed;
                bottom: 120px;
                left: 50%;
                transform: translateX(-50%);
                background: rgba(0, 0, 0, 0.8);
                color: white;
                padding: 12px 20px;
                border-radius: 24px;
                font-size: 14px;
                font-weight: 500;
                z-index: 1000;
                animation: toastIn 0.3s ease;
            }
            
            @keyframes toastIn {
                from {
                    opacity: 0;
                    transform: translateX(-50%) translateY(20px);
                }
                to {
                    opacity: 1;
                    transform: translateX(-50%) translateY(0);
                }
            }
            
            @keyframes toastOut {
                from {
                    opacity: 1;
                    transform: translateX(-50%) translateY(0);
                }
                to {
                    opacity: 0;
                    transform: translateX(-50%) translateY(-20px);
                }
            }
        `;
        
        if (!document.querySelector('style[data-toast]')) {
            style.setAttribute('data-toast', 'true');
            document.head.appendChild(style);
        }

        document.body.appendChild(toast);

        // 3秒后自动消失
        setTimeout(() => {
            toast.style.animation = 'toastOut 0.3s ease';
            setTimeout(() => {
                if (toast.parentNode) {
                    toast.remove();
                }
            }, 300);
        }, 3000);
    }

    // 页面滚动优化
    let isScrolling = false;
    const header = document.querySelector('.detail-header');

    window.addEventListener('scroll', () => {
        if (!isScrolling) {
            window.requestAnimationFrame(() => {
                const scrollTop = window.pageYOffset;
                
                if (scrollTop > 50) {
                    header.style.backgroundColor = 'rgba(255, 255, 255, 0.98)';
                    header.style.boxShadow = '0 1px 3px rgba(0, 0, 0, 0.1)';
                } else {
                    header.style.backgroundColor = 'rgba(255, 255, 255, 0.95)';
                    header.style.boxShadow = 'none';
                }
                
                isScrolling = false;
            });
        }
        isScrolling = true;
    });

    // 页面加载动画
    const sections = document.querySelectorAll('.section');
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.animation = 'slideInUp 0.5s ease forwards';
            }
        });
    }, observerOptions);

    sections.forEach(section => {
        section.style.opacity = '0';
        section.style.transform = 'translateY(20px)';
        observer.observe(section);
    });

    // 性能优化：防抖函数
    function debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }

    // 响应式字体大小调整
    function adjustFontSize() {
        const width = window.innerWidth;
        const root = document.documentElement;
        
        if (width <= 320) {
            root.style.fontSize = '14px';
        } else if (width <= 375) {
            root.style.fontSize = '15px';
        } else {
            root.style.fontSize = '16px';
        }
    }

    // 监听窗口大小变化
    window.addEventListener('resize', debounce(adjustFontSize, 250));
    
    // 初始调整
    adjustFontSize();

    console.log('展会详情页已加载完成');
});
