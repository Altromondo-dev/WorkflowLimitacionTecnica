sap.ui.define([
	"Transener/NuevaLimitacionTecnica/services/oDataServices"
], function(oDataServices) {
	"use strict";

	return {
		saveLimitacion : function(oData,onSuccessCallback, onErrorCallback) {		
			var odataModel = oDataServices.getModel();
			odataModel.create("/LimitacionTecnicaSet", oData, {
				success: onSuccessCallback,
				error: onErrorCallback
			});
		},
		
		updateLimitacion: function(oData,onSuccessCallback, onErrorCallback){
			var odataModel = oDataServices.getModel();
			odataModel.update("/LimitacionTecnicaSet('" + oData.Idlimitacion + "')", oData, {
				success: onSuccessCallback,
				error: onErrorCallback
			});
		}
	};
});