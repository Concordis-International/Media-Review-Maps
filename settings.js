// =====================================================================
//  Media review map settings
//  This is the only file to edit to change how the map looks.
//  Monthly updates do NOT need any change here: just add a CSV file
//  named YYYY-MM.csv (for example 2026-12.csv) to the "data" folder.
// =====================================================================

var MAP_SETTINGS = {

    // Title shown at the top of the map and in the browser tab.
    title: "Concordis Media Review",

    // The earliest month that has a file in the "data" folder.
    // The map looks for every month from this one up to next month.
    firstMonth: "2026-10",

    // One colour per Type. Spelling must match the "Type" column
    // (capital letters and extra spaces don't matter).
    // A Type that is not listed here still shows, in grey.
    typeColours: {
        "Security":              "rgb(85,230,114)",
        "Politics & Governance": "rgb(17,192,236)",
        "Humanitarian":          "rgb(199,218,114)",
        "Resilience & Extras":   "rgb(226,67,197)",
        "Economy":               "rgb(243,156,18)",
        "Environment":           "rgb(211,101,76)"
    },

    // Colour for a Type that is not in the list above.
    otherColour: "rgb(150,150,150)",

    // Dot size, in pixels.
    dotRadius: 4
};
