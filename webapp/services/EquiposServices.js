sap.ui.define([
	"Transener/NuevaLimitacionTecnica/services/oDataServices"
], function (oDataServices) {
	"use strict";

	return {

		LoadEquipos: function (estatacionId, onSuccessCallback, onErrorCallback) {
			var filters = [];
			filters.push(new sap.ui.model.Filter("Estacion", sap.ui.model.FilterOperator.EQ, estatacionId));
			var odataModel = oDataServices.getModel();
			odataModel.read("/EquiposLtSet", {
				filters: filters,
				success: onSuccessCallback,
				error: onErrorCallback
			});
		}
	};
});