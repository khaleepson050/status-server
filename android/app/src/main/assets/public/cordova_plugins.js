
  cordova.define('cordova/plugin_list', function(require, exports, module) {
    module.exports = [
      {
          "id": "cordova-plugin-applovin-max.AppLovinMAX",
          "file": "plugins/cordova-plugin-applovin-max/www/applovinmax.js",
          "pluginId": "cordova-plugin-applovin-max",
        "clobbers": [
          "applovin"
        ]
        },
      {
          "id": "cc.fovea.cordova.purchase.InAppBillingPlugin",
          "file": "plugins/cc.fovea.cordova.purchase/www/store-android.js",
          "pluginId": "cc.fovea.cordova.purchase",
        "clobbers": [
          "store"
        ]
        }
    ];
    module.exports.metadata =
    // TOP OF METADATA
    {
      "cc.fovea.cordova.purchase": "10.5.3",
      "cordova-plugin-applovin-max": "2.1.0"
    };
    // BOTTOM OF METADATA
    });
    