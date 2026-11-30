// Dot style for the media review layer. Colours come from settings.js.
var mediaReviewStyleCache = {};

function mediaReviewColour(type) {
    var key = String(type || '').trim().toLowerCase();
    var colours = MAP_SETTINGS.typeColours;
    for (var name in colours) {
        if (name.trim().toLowerCase() === key) { return colours[name]; }
    }
    return MAP_SETTINGS.otherColour;
}

var style_MediaReview_5 = function(feature, resolution) {
    var colour = mediaReviewColour(feature.get('Type'));
    if (!mediaReviewStyleCache[colour]) {
        mediaReviewStyleCache[colour] = [new ol.style.Style({
            image: new ol.style.Circle({
                radius: MAP_SETTINGS.dotRadius,
                stroke: new ol.style.Stroke({color: 'rgba(35,35,35,1.0)', width: 0}),
                fill: new ol.style.Fill({color: colour})
            })
        })];
    }
    return mediaReviewStyleCache[colour];
};
