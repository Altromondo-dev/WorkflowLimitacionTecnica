sap.ui.define([    
	"Transener/NuevaLimitacionTecnica/services/oDataServices3"
], function(oDataServices) {
	"use strict";

	return {
        
		loadSignature : function(onSuccessCallback, onErrorCallback) {			
			var odataModel = oDataServices.getModel();
			odataModel.read("/FirmasUsuariosSet('')",{		
				success: onSuccessCallback,
				error: onErrorCallback
			});
		}
	};
});