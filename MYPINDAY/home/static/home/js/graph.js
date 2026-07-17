// ---------------------------------------------------------
// My Pin Day — 증상 그래프
// views.py를 그대로 사용 (JSON API 없이, 쿼리스트링으로 페이지를 다시 불러오는 방식)
// ---------------------------------------------------------

// select의 value / views.py의 symptom 키와 동일해야 함
const METRICS = {
    hot_flash: {
        label: '열감발생횟수',
        categories: ['없음', '1회', '2-3회', '4-5회', '수시로']
    },
    night_sweat: {
        label: '식은땀 발생으로 잠에서 깬 횟수',
        categories: ['없음', '1회', '2-3회', '4-5회', '수시로']
    },
    dryness: {
        label: '질 건조증으로 인한 가려움, 작열감',
        categories: ['없음', '1회', '2-3회', '4-5회', '수시로']
    }
};

const chartArea = document.getElementById('chartArea');
const detailDate = document.getElementById('detailDate');
const metricSelect = document.getElementById('metricSelect');

// 템플릿에 심어둔 JSON 값(id로 지정한 script 태그)을 안전하게 꺼내온다.
function getDomJSON(id, fallback) {
    const el = document.getElementById(id);
    if (!el) return fallback;
    try {
        return JSON.parse(el.textContent);
    } catch (err) {
        return fallback;
    }
}

// "2026-07-11" -> Date 객체 (로컬 자정 기준, 타임존 밀림 방지)
function parseISODate(str) {
    const [y, m, d] = str.split('-').map(Number);
    return new Date(y, m - 1, d);
}

function formatDateKey(d) {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
}

function addDays(d, n) {
    const copy = new Date(d);
    copy.setDate(copy.getDate() + n);
    return copy;
}

// graph_data([{date, value, label}, ...]) -> { "2026-07-11": 1, ... }
function buildDayValueMap(graphData) {
    const map = {};
    graphData.forEach((item) => {
        map[item.date] = item.value;
    });
    return map;
}

// 1주: 하루 단위, 기록 없는 날은 null(빈 구간)
function buildDailySeries(startDate, endDate, dayValueMap) {
    const labels = [];
    const values = [];
    let cur = startDate;
    while (cur <= endDate) {
        const key = formatDateKey(cur);
        labels.push(`${cur.getDate()}일`);
        values.push(key in dayValueMap ? dayValueMap[key] : null);
        cur = addDays(cur, 1);
    }
    return { labels, values };
}

// 1개월: 전체 기간을 4등분해서 "1주/2주/3주/4주"로 묶고, 각 구간 평균값 사용
function buildWeeklySeries(startDate, endDate, dayValueMap) {
    const totalDays = Math.round((endDate - startDate) / 86400000) + 1;
    const bucketCount = 4;
    const bucketSize = Math.ceil(totalDays / bucketCount);

    const labels = [];
    const values = [];

    for (let b = 0; b < bucketCount; b++) {
        const bucketStart = addDays(startDate, b * bucketSize);
        if (bucketStart > endDate) break;
        let bucketEnd = addDays(bucketStart, bucketSize - 1);
        if (bucketEnd > endDate) bucketEnd = endDate;

        let sum = 0;
        let count = 0;
        let cur = bucketStart;
        while (cur <= bucketEnd) {
            const key = formatDateKey(cur);
            if (key in dayValueMap) {
                sum += dayValueMap[key];
                count += 1;
            }
            cur = addDays(cur, 1);
        }

        labels.push(`${b + 1}주`);
        values.push(count > 0 ? Math.round(sum / count) : null);
    }

    return { labels, values };
}

// 6개월/1년: 월 단위로 묶어서 "n월"로 표시, 각 월 평균값 사용
function buildMonthlySeries(startDate, endDate, dayValueMap) {
    const labels = [];
    const values = [];
    const order = [];
    const buckets = {};

    let cur = startDate;
    while (cur <= endDate) {
        const key = `${cur.getFullYear()}-${cur.getMonth()}`;
        if (!(key in buckets)) {
            buckets[key] = { sum: 0, count: 0, month: cur.getMonth() + 1 };
            order.push(key);
        }
        const dayKey = formatDateKey(cur);
        if (dayKey in dayValueMap) {
            buckets[key].sum += dayValueMap[dayKey];
            buckets[key].count += 1;
        }
        cur = addDays(cur, 1);
    }

    order.forEach((key) => {
        const b = buckets[key];
        labels.push(`${b.month}월`);
        values.push(b.count > 0 ? Math.round(b.sum / b.count) : null);
    });

    return { labels, values };
}

function buildSVGChart(labels, values, categories) {
    const width = 640;
    const height = 320;
    const padLeft = 16;
    const padRight = 70;
    const padTop = 24;
    const padBottom = 36;

    const plotW = width - padLeft - padRight;
    const plotH = height - padTop - padBottom;
    const levels = categories.length; // e.g. 5
    const stepX = labels.length > 1 ? plotW / (labels.length - 1) : 0;

    const yForLevel = (levelIdx) => padTop + plotH - (levelIdx / (levels - 1)) * plotH;
    const xForIndex = (i) => padLeft + i * stepX;


    let gridSVG = '';
    for (let lvl = 0; lvl < levels; lvl++) {
        const y = yForLevel(lvl);
        gridSVG += `<line class="chart-grid-line" x1="${padLeft}" y1="${y}" x2="${width - padRight + 20}" y2="${y}"></line>`;
        gridSVG += `<text class="chart-axis-label" x="${width - padRight + 30}" y="${y + 4}">${categories[lvl]}</text>`;
    }


    let xLabelsSVG = '';
    labels.forEach((lab, i) => {
        xLabelsSVG += `<text class="chart-x-label" text-anchor="middle" x="${xForIndex(i)}" y="${height - 8}">${lab}</text>`;
    });


    let pathSVG = '';
    let currentPath = '';
    let ptsSVG = '';

    values.forEach((v, i) => {
        if (v === null || v === undefined) {
            if (currentPath) {
                pathSVG += `<path class="chart-line" d="${currentPath}"></path>`;
                currentPath = '';
            }
            return;
        }
        const x = xForIndex(i);
        const y = yForLevel(v);
        currentPath += (currentPath ? ' L ' : 'M ') + `${x} ${y}`;
        ptsSVG += `<circle class="chart-point" data-index="${i}" data-value="${v}" cx="${x}" cy="${y}" r="6"></circle>`;
    });
    if (currentPath) {
        pathSVG += `<path class="chart-line" d="${currentPath}"></path>`;
    }

    return `
        <svg viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg">
            ${gridSVG}
            ${pathSVG}
            ${ptsSVG}
            ${xLabelsSVG}
        </svg>
    `;
}

function render() {
    const currentMetric = metricSelect.value;
    const metric = METRICS[currentMetric] || METRICS.hot_flash;

    const graphData = getDomJSON('graph-data', []);
    const period = getDomJSON('period-value', 'month');
    const startDateStr = getDomJSON('start-date', null);
    const endDateStr = getDomJSON('end-date', null);

    if (!graphData.length || !startDateStr || !endDateStr) {
        chartArea.innerHTML = `<div class="chartState">기록이 없습니다.</div>`;
        return;
    }

    const dayValueMap = buildDayValueMap(graphData);
    const startDate = parseISODate(startDateStr);
    const endDate = parseISODate(endDateStr);

    let series;
    if (period === 'week') {
        series = buildDailySeries(startDate, endDate, dayValueMap);
    } else if (period === 'month') {
        series = buildWeeklySeries(startDate, endDate, dayValueMap);
    } else {
        // 6months / year
        series = buildMonthlySeries(startDate, endDate, dayValueMap);
    }

    chartArea.innerHTML = `
        <div class="chartWrap">
            ${buildSVGChart(series.labels, series.values, metric.categories)}
            <div class="chart-tooltip" id="chartTooltip"></div>
        </div>
    `;

    attachPointEvents(series.labels, series.values, metric.categories);
}

function attachPointEvents(labels, values, categories) {
    const tooltip = document.getElementById('chartTooltip');
    const wrap = chartArea.querySelector('.chartWrap');
    const points = chartArea.querySelectorAll('.chart-point');

    points.forEach((pt) => {
        const showTooltip = () => {
            points.forEach((p) => p.classList.remove('active-point'));
            pt.classList.add('active-point');

            const idx = Number(pt.dataset.index);
            const val = Number(pt.dataset.value);
            const cx = Number(pt.getAttribute('cx'));
            const cy = Number(pt.getAttribute('cy'));
            const svg = chartArea.querySelector('svg');
            const svgRect = svg.getBoundingClientRect();
            const scaleX = svgRect.width / svg.viewBox.baseVal.width;
            const scaleY = svgRect.height / svg.viewBox.baseVal.height;

            tooltip.textContent = `${labels[idx]} · ${categories[val]}`;
            tooltip.style.left = `${cx * scaleX}px`;
            tooltip.style.top = `${cy * scaleY}px`;
            tooltip.classList.add('visible');
        };

        pt.addEventListener('mouseenter', showTooltip);
        pt.addEventListener('click', showTooltip);
    });

    wrap.addEventListener('mouseleave', () => {
        points.forEach((p) => p.classList.remove('active-point'));
        tooltip.classList.remove('visible');
    });
}

// 기간 버튼: 쿼리스트링만 바꿔서 페이지를 다시 요청 (views.py가 그대로 처리)
document.querySelectorAll('.week').forEach((btn) => {
    btn.addEventListener('click', () => {
        const url = new URL(window.location.href);
        url.searchParams.set('period', btn.dataset.range);
        window.location.href = url.toString();
    });
});

// 증상 select도 마찬가지로 쿼리스트링만 바꿔서 재요청
metricSelect.addEventListener('change', (e) => {
    const url = new URL(window.location.href);
    url.searchParams.set('symptom', e.target.value);
    window.location.href = url.toString();
});

render();