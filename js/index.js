var app = {
    
    initialize: function() {
        this.bindEvents();
    },

    bindEvents: function() {
        document.addEventListener('deviceready', this.onDeviceReady, false);
    },

    onDeviceReady: function() {

        if (!window.device) {
            window.device = { platform: 'Browser' };
        }


        $('.loader-all').hide();

        CargarDatos();

        try{
            // var push = PushNotification.init({
            //     "android": {
            //         "senderID": "263807991024", "iconColor": "white"
            //     },
            //     "ios": {"alert": "true", "badge": "true", "sound": "true"}, 
            //     "windows": {} 
            // });
            
            // push.on('registration', function(data) {
            //     SetKeyGCM(data.registrationId);
            // });

            // push.on('notification', function(data) {

            //     AccionPush(data.additionalData.info);

            //     push.finish(function () {
            //         //console.log('finish successfully called');
            //     });
            // });

            // push.on('error', function(e) {
            //     //alert("push error");
            // });
        } catch (e){
            //alert(e.message);
        }
    }
};

app.initialize();
