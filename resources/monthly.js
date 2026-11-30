// Monthly media review loader.
// Finds the data/YYYY-MM.csv files, adds a month selector, draws the dots of
// the chosen month, keeps the legend up to date and shows story cards on hover.
// Nothing in this file needs to change from month to month.
(function () {
    var S = MAP_SETTINGS;
    var MONTH_NAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July',
                       'August', 'September', 'October', 'November', 'December'];
    var FIELDS = ['Title', 'Date', 'Type', 'Link', 'Source Name', 'Location', 'Latitude', 'Longitude'];
    var ALIASES = {
        'title': 'Title', 'headline': 'Title',
        'date': 'Date',
        'type': 'Type', 'category': 'Type',
        'link': 'Link', 'url': 'Link',
        'source name': 'Source Name', 'source': 'Source Name',
        'location': 'Location', 'place': 'Location',
        'latitude': 'Latitude', 'lat': 'Latitude',
        'longitude': 'Longitude', 'lon': 'Longitude', 'long': 'Longitude', 'lng': 'Longitude'
    };
    var cache = {};

    // ---------- helpers ----------
    function monthLabel(m) {
        return MONTH_NAMES[Number(m.slice(5, 7)) - 1] + ' ' + m.slice(0, 4);
    }
    function nextMonth(m) {
        var y = Number(m.slice(0, 4)), mo = Number(m.slice(5, 7)) + 1;
        if (mo > 12) { mo = 1; y += 1; }
        return y + '-' + (mo < 10 ? '0' : '') + mo;
    }
    function esc(s) {
        return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
                        .replace(/"/g, '&quot;');
    }

    // CSV parser: handles quotes, commas or semicolons (French Excel), BOM, CRLF.
    function parseCsv(text) {
        text = text.replace(/^﻿/, '');
        var firstLine = text.split(/\r?\n/, 1)[0];
        var delim = (firstLine.split(';').length > firstLine.split(',').length) ? ';' : ',';
        var rows = [], row = [], field = '', inQuotes = false;
        for (var i = 0; i < text.length; i++) {
            var c = text[i];
            if (inQuotes) {
                if (c === '"') {
                    if (text[i + 1] === '"') { field += '"'; i++; } else { inQuotes = false; }
                } else { field += c; }
            } else if (c === '"') {
                inQuotes = true;
            } else if (c === delim) {
                row.push(field); field = '';
            } else if (c === '\n' || c === '\r') {
                if (c === '\r' && text[i + 1] === '\n') { i++; }
                row.push(field); rows.push(row); row = []; field = '';
            } else { field += c; }
        }
        if (field !== '' || row.length) { row.push(field); rows.push(row); }
        return rows;
    }

    function toNumber(v) {
        var n = parseFloat(String(v || '').trim().replace(',', '.'));
        return isFinite(n) ? n : null;
    }

    // Turn a CSV text into map features. Returns {features, skipped}.
    function buildFeatures(text) {
        var rows = parseCsv(text);
        var header = (rows.shift() || []).map(function (h) {
            return ALIASES[h.trim().toLowerCase()] || h.trim();
        });
        var features = [], skipped = [];
        rows.forEach(function (r, i) {
            if (r.every(function (v) { return v.trim() === ''; })) { return; }  // empty line
            var p = {};
            header.forEach(function (h, j) { p[h] = (r[j] || '').trim(); });
            var lat = toNumber(p.Latitude), lon = toNumber(p.Longitude);
            if (lat === null || lon === null || Math.abs(lat) > 90 || Math.abs(lon) > 180) {
                skipped.push({row: i + 2, title: p.Title || '(no title)'});
                return;
            }
            var f = new ol.Feature({
                geometry: new ol.geom.Point(ol.proj.fromLonLat([lon, lat]))
            });
            FIELDS.forEach(function (k) {
                f.set(k, k === 'Latitude' ? lat : k === 'Longitude' ? lon : (p[k] || null));
            });
            features.push(f);
        });
        return {features: features, skipped: skipped};
    }

    // ---------- legend ----------
    function updateLegend(features) {
        var seen = {};
        features.forEach(function (f) {
            var t = String(f.get('Type') || '').trim();
            if (t) { seen[t.toLowerCase()] = seen[t.toLowerCase()] || t; }
        });
        var html = 'Media Review<br />';
        var order = Object.keys(S.typeColours).map(function (t) { return t.trim(); });
        Object.keys(seen).forEach(function (k) {
            var known = order.some(function (t) { return t.toLowerCase() === k; });
            if (!known) { order.push(seen[k]); }
        });
        order.forEach(function (t) {
            if (!seen[t.toLowerCase()]) { return; }
            html += '<span class="mr-dot" style="background:' + mediaReviewColour(t) + '"></span> ' +
                    esc(t) + '<br />';
        });
        lyr_MediaReview_5.set('title', html);
        if (typeof layerSwitcher !== 'undefined' && layerSwitcher.renderPanel) {
            layerSwitcher.renderPanel();
        }
    }

    // ---------- top bar ----------
    var bar = document.createElement('div');
    bar.className = 'mr-bar ol-unselectable';
    bar.innerHTML = '<span class="mr-title">' + esc(S.title) + '</span>' +
                    '<select class="mr-select" aria-label="Month" disabled><option>Loading…</option></select>' +
                    '<span class="mr-note"></span>';
    document.getElementById('map').appendChild(bar);
    var select = bar.querySelector('.mr-select');
    var note = bar.querySelector('.mr-note');

    function showMonth(m) {
        var result = buildFeatures(cache[m]);
        jsonSource_MediaReview_5.clear();
        jsonSource_MediaReview_5.addFeatures(result.features);
        updateLegend(result.features);
        container.style.display = 'none';
        document.title = S.title + ' – ' + monthLabel(m);
        note.textContent = result.features.length + ' stories' +
            (result.skipped.length ? ' · ' + result.skipped.length + ' without a valid location not shown' : '');
        if (result.skipped.length && window.console) {
            console.warn('Rows not shown in ' + m + ' (missing or invalid Latitude/Longitude):', result.skipped);
        }
        var url = new URL(window.location.href);
        url.searchParams.set('month', m);
        window.history.replaceState(null, '', url);
    }

    // ---------- find the monthly files ----------
    var today = new Date();
    var last = nextMonth(today.getFullYear() + '-' + String(today.getMonth() + 1).padStart(2, '0'));
    var candidates = [];
    for (var m = S.firstMonth; m <= last && candidates.length < 240; m = nextMonth(m)) { candidates.push(m); }

    Promise.all(candidates.map(function (m) {
        return fetch('data/' + m + '.csv', {cache: 'no-cache'})
            .then(function (r) { return r.ok ? r.text() : null; })
            .then(function (t) { if (t && t.trim()) { cache[m] = t; } })
            .catch(function () {});
    })).then(function () {
        var months = Object.keys(cache).sort().reverse();   // newest first
        if (!months.length) {
            select.innerHTML = '<option>No months found</option>';
            note.textContent = 'Add a file such as data/' + candidates[candidates.length - 2] + '.csv';
            return;
        }
        select.innerHTML = months.map(function (m) {
            return '<option value="' + m + '">' + monthLabel(m) + '</option>';
        }).join('');
        select.disabled = false;
        var wanted = new URLSearchParams(window.location.search).get('month');
        var start = months.indexOf(wanted) >= 0 ? wanted : months[0];
        select.value = start;
        showMonth(start);
        select.addEventListener('change', function () { showMonth(select.value); });
    });

    // ---------- story card on hover (desktop) ----------
    // The card stays open when the mouse leaves the dot, so its link can be clicked.
    // On phones and tablets, tapping a dot opens the same card.
    var lastKey = null;
    map.on('pointermove', function (evt) {
        if (evt.dragging) { return; }
        var hits = [];
        map.forEachFeatureAtPixel(evt.pixel, function (f, layer) {
            if (layer === lyr_MediaReview_5) { hits.push(f); }
        }, {hitTolerance: 3});
        if (!hits.length) { return; }
        var key = hits.map(function (f) { return ol.util.getUid(f); }).join(',');
        if (key === lastKey && container.style.display === 'block') { return; }
        lastKey = key;
        var html = '<ul>';
        hits.forEach(function (f) {
            html += '<li><table><a><b>' + lyr_MediaReview_5.get('popuplayertitle') + '</b></a>' +
                    createPopupField(f, f.getKeys(), lyr_MediaReview_5) + '</table></li>';
        });
        content.innerHTML = html + '</ul>';
        container.style.display = 'block';
        overlayPopup.setPosition(hits[0].getGeometry().getCoordinates());
    });
    closer.addEventListener('click', function () { lastKey = null; });
})();
