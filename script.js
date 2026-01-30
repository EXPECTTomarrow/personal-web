document.addEventListener('DOMContentLoaded', () => {
    const countdownList = document.getElementById('countdown-list');
    const itemNameInput = document.getElementById('item-name');
    const itemDurationInput = document.getElementById('item-duration');
    const addItemBtn = document.getElementById('add-item-btn');

    // Custom Select Logic
    const customSelect = document.getElementById('custom-unit-select');
    let selectSelected = null;
    
    if (customSelect) {
        selectSelected = customSelect.querySelector('.select-selected');
        const selectItems = customSelect.querySelector('.select-items');
        const options = selectItems.querySelectorAll('div');

        if (selectSelected && selectItems) {
            selectSelected.addEventListener('click', (e) => {
                e.stopPropagation();
                selectItems.classList.toggle('select-hide');
                selectSelected.classList.toggle('select-arrow-active');
            });

            options.forEach(option => {
                option.addEventListener('click', (e) => {
                    e.stopPropagation();
                    selectSelected.innerHTML = option.innerHTML;
                    selectSelected.dataset.value = option.dataset.value;
                    selectItems.classList.add('select-hide');
                    selectSelected.classList.remove('select-arrow-active');
                    
                    // Highlight selected
                    options.forEach(opt => opt.classList.remove('same-as-selected'));
                    option.classList.add('same-as-selected');
                });
            });

            document.addEventListener('click', (e) => {
                if (!customSelect.contains(e.target)) {
                    selectItems.classList.add('select-hide');
                    selectSelected.classList.remove('select-arrow-active');
                }
            });
        }
    }

    let items = JSON.parse(localStorage.getItem('countdownItems')) || [];
    let intervalId;

    const saveItems = () => {
        localStorage.setItem('countdownItems', JSON.stringify(items));
    };

    const renderItems = () => {
        countdownList.innerHTML = '';
        if (items.length === 0) {
            if (intervalId) {
                clearInterval(intervalId);
                intervalId = null;
            }
            return;
        }

        items.forEach((item, index) => {
            const now = new Date().getTime();
            const endTime = item.startTime + item.days * 24 * 60 * 60 * 1000;
            const timeLeft = endTime - now;

            const days = Math.floor(timeLeft / (1000 * 60 * 60 * 24));
            const hours = Math.floor((timeLeft % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
            const minutes = Math.floor((timeLeft % (1000 * 60 * 60)) / (1000 * 60));
            const seconds = Math.floor((timeLeft % (1000 * 60)) / 1000);

            const itemElement = document.createElement('div');
            itemElement.classList.add('countdown-item');

            let timeLeftText = '';
            if (timeLeft < 0) {
                timeLeftText = `<span style="color: #ff453a;">已到期</span>`;
            } else {
                let parts = [];
                if (days > 0) parts.push(`${days}d`);
                if (hours > 0 || parts.length > 0) parts.push(`${hours}h`);
                if (minutes > 0 || parts.length > 0) parts.push(`${minutes}m`);
                parts.push(`${seconds}s`);
                
                timeLeftText = parts.join(' ');
            }

            itemElement.innerHTML = `
                <div class="delete-icon" data-index="${index}">×</div>
                <div class="item-info">
                    <span class="item-name">${item.name}</span>
                </div>
                <div class="item-time-left">${timeLeftText}</div>
                <div class="item-actions">
                    <button class="reset-btn" data-index="${index}">重置</button>
                </div>
            `;
            countdownList.appendChild(itemElement);
        });

        if (!intervalId) {
            intervalId = setInterval(renderItems, 1000);
        }
    };

    addItemBtn.addEventListener('click', () => {
        const name = itemNameInput.value.trim();
        const duration = parseInt(itemDurationInput.value);
        const unit = parseInt(selectSelected.dataset.value);

        if (name && duration > 0) {
            const days = duration * unit;
            items.push({
                name: name,
                days: days,
                startTime: new Date().getTime()
            });
            itemNameInput.value = '';
            itemDurationInput.value = '';
            saveItems();
            renderItems();
        } else {
            alert('请输入有效的任务名称和时长');
        }
    });

    countdownList.addEventListener('click', (e) => {
        const index = e.target.dataset.index;
        if (e.target.classList.contains('reset-btn')) {
            items[index].startTime = new Date().getTime();
            saveItems();
            renderItems();
        }
        if (e.target.classList.contains('delete-icon')) {
            items.splice(index, 1);
            saveItems();
            renderItems();
        }
    });
    
    renderItems();
});
