/* ===== Deanery (Dekania) Data & Rendering ===== */

function getDekaniaData() {
    return fetch('data/dekania.json').then(function (res) {
        return res.json();
    });
}

function dkEscape(str) {
    return String(str == null ? '' : str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
}

function dkLink(url) {
    return url || '#';
}

function dkCountOutstations(parish) {
    return (parish.outstations || []).length;
}

function dkParishCard(parish, index) {
    var out = parish.outstations || [];
    var tags = out.map(function (o) {
        return '<span class="dk-tag">' + dkEscape(o) + '</span>';
    }).join('');

    var details = parish.details || '';
    var explore = '';
    if (details && details !== '#' && details.indexOf('error-404') === -1) {
        explore = '<a href="' + dkLink(details) + '" class="dk-btn dk-btn-outline">more <i class="fa fa-arrow-right"></i></a>';
    }

    return '<div class="col-lg-4 col-md-6 m-b30 dk-col">' +
        '<div class="dk-card">' +
            '<div class="dk-card-top">' +
                '<span class="dk-badge">' + (index < 10 ? '0' + index : index) + '</span>' +
                '<h4 class="dk-card-title">' + dkEscape(parish.parish) + '</h4>' +
            '</div>' +
            '<div class="dk-card-body">' +
                '<div class="dk-label">Mapadri</div>' +
                '<p class="dk-text">' + dkEscape(parish.priests || parish.overseers || 'N/A') + '</p>' +
                '<div class="dk-label">Mawasiliano</div>' +
                '<p class="dk-text">' + dkEscape(parish.contacts || 'N/A') + '</p>' +
                '<div class="dk-label">Vigango/Outstations (' + out.length + ')</div>' +
                '<div class="dk-tags">' + tags + '</div>' +
            '</div>' +
            '<div class="dk-btn-row">' +
                '<a href="' + dkLink(parish.location) + '" target="_blank" class="dk-btn dk-btn-primary"><i class="fa fa-map-marker"></i> direction</a>' +
                explore +
            '</div>' +
        '</div>' +
    '</div>';
}

function renderDeaneryPage(key) {
    getDekaniaData().then(function (data) {
        var d = data[key];
        if (!d) {
            var wrap = document.getElementById('parish-cards');
            if (wrap) wrap.innerHTML = '<div class="col-12"><p>Hakuna data kwa Dekania hii.</p></div>';
            return;
        }

        var total = d.parishes.reduce(function (n, p) {
            return n + dkCountOutstations(p);
        }, 0);

        if (document.getElementById('dean-name')) {
            document.getElementById('dean-name').textContent = d.dean || 'N/A';
        }
        if (document.getElementById('parish-count')) {
            document.getElementById('parish-count').textContent = d.parishes.length;
        }
        if (document.getElementById('outstation-count')) {
            document.getElementById('outstation-count').textContent = total;
        }

        var wrap = document.getElementById('parish-cards');
        if (wrap) {
            wrap.innerHTML = d.parishes.map(function (p, i) {
                return dkParishCard(p, i + 1);
            }).join('');
        }
    });
}

function renderDeaneriesHub(containerId) {
    getDekaniaData().then(function (data) {
        var wrap = document.getElementById(containerId);
        if (!wrap) return;

        var html = Object.keys(data).map(function (key) {
            var d = data[key];
            var total = d.parishes.reduce(function (n, p) {
                return n + dkCountOutstations(p);
            }, 0);

            return '<div class="col-lg-4 col-md-6 m-b30 dk-col">' +
                '<div class="dk-card">' +
                    '<div class="dk-card-top">' +
                        '<h4 class="dk-card-title">Dekania ya ' + dkEscape(key) + '</h4>' +
                    '</div>' +
                    '<div class="dk-card-body">' +
                        '<div class="dk-label">Dean</div>' +
                        '<p class="dk-text">' + dkEscape(d.dean || 'N/A') + '</p>' +
                        '<div class="dk-stats">' +
                            '<div class="dk-stat"><span>' + d.parishes.length + '</span>Parokia</div>' +
                            '<div class="dk-stat"><span>' + total + '</span>Vigango/Outstations</div>' +
                        '</div>' +
                    '</div>' +
                    '<div class="dk-btn-row">' +
                        '<a href="dekania-' + key.toLowerCase() + '.html" class="dk-btn dk-btn-primary">Parokia za dekania hii<i class="fa fa-arrow-right"></i></a>' +
                    '</div>' +
                '</div>' +
            '</div>';
        }).join('');

        wrap.innerHTML = html;
    });
}

/* Backward-compatible legacy renderer (old parishes.html table view) */
function loadDekania(name) {
    getDekaniaData().then(function (data) {
        var d = data[name];
        var out = document.getElementById('output');
        if (!out) return;
        if (!d) {
            out.innerHTML = '<p>No data found</p>';
            return;
        }

        var html = '<p><strong>Dean:</strong> ' + dkEscape(d.dean || 'N/A') + '</p>';
        html += '<table class="table table-bordered"><thead><tr><th width="50%">Parish Details</th><th width="50%">Outstations</th></tr></thead><tbody>';

        d.parishes.forEach(function (p) {
            var list = '<ul>';
            (p.outstations || []).forEach(function (o) {
                list += '<li>' + dkEscape(o) + '</li>';
            });
            list += '</ul>';

            html += '<tr class="parish-row"><td class="parish-card">' +
                '<strong>' + dkEscape(p.parish) + '</strong><br>' +
                '<strong>Priests:</strong><br>' + dkEscape(p.priests || p.overseers || 'N/A') + '<br><br>' +
                '<strong>Contacts:</strong> ' + dkEscape(p.contacts || 'N/A') + '<br>' +
                '&#128205; <a href="' + dkLink(p.location) + '" target="_blank">Find a Parish</a><br>' +
                '&#128279; <a href="' + dkLink(p.details) + '" class="btn btn-sm btn-primary">Explore the Parish</a>' +
                '</td><td>' + list + '</td></tr>';
        });

        html += '</tbody></table>';
        out.innerHTML = html;
    });
}
