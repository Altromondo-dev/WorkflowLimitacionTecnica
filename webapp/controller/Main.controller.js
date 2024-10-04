sap.ui.define([
	"sap/ui/core/mvc/Controller",
	"Transener/NuevaLimitacionTecnica/services/EstacionesServices",
	"Transener/NuevaLimitacionTecnica/services/EquiposServices",
	"Transener/NuevaLimitacionTecnica/services/FirmasUsuariosServices",
	"Transener/NuevaLimitacionTecnica/utils/MessageBoxHelper",
	"Transener/NuevaLimitacionTecnica/services/EmpresaServices",
	"Transener/NuevaLimitacionTecnica/services/TiposServices",
	"Transener/NuevaLimitacionTecnica/services/UserService",
	"Transener/NuevaLimitacionTecnica/services/AlcanceServices",
	"Transener/NuevaLimitacionTecnica/services/LimitacionTecnicaServices",
	"sap/m/MessageToast"
], function (Controller, EstacionesServices, EquiposServices, FirmasUsuariosServices, MessageBoxHelper, EmpresaServices, TiposServices,
	UserService, AlcanceServices, LimitacionTecnicaServices, MessageToast) {
	"use strict";

	var falseConsole = console;

	return Controller.extend("Transener.NuevaLimitacionTecnica.controller.Main", {

		onInit: function () {
			var cUrl = this.getBaseURL(); //migracion CF

			this.InitModel();
			this.loadFirma();
			this.LoadEmpresa();
			this.LoadTiposModel();
			this.loadAlcance();
			this.loadUser();
		},

		//INI migracion CF
		getBaseURL: function () { 
            var appId  = this.getOwnerComponent().getManifestEntry("/sap.app/id"); 

            var appPath = appId.replaceAll(".", "/"); 
            var appModulePath = jQuery.sap.getModulePath(appPath); 
             
            var jsonModel = sap.ui.getCore().getModel("appCurrentInfo"); 
            //checks if the model exists 
            if (!jsonModel) { 
                jsonModel = new sap.ui.model.json.JSONModel(); 
                jsonModel.setSizeLimit(9999); 
                jsonModel.appUrl = appModulePath; 
                sap.ui.getCore().setModel(jsonModel, "appCurrentInfo"); 
                //initilializing = appModulePath;  
                jsonModel.setData({}); 
            } 
            return appModulePath;
        }, 
		//FIN migracion CF
		
		loadUser: async function () {
			// var that = this;
			// UserService.getUser(function (user) {
			// 	var model = new sap.ui.model.json.JSONModel(user);
			// 	that.getView().setModel(model, "UserModel");
			// }, function (err) {
			// 	falseConsole.log(err);
			// });
			var model = new sap.ui.model.json.JSONModel();
			try {
				const aData = await UserService.getUser();
				model.setData(aData);
			} catch (error) {
				model.setData({});
			}
			this.getView().setModel(model, "UserModel");
		},

		LoadTiposModel: function () {
			TiposServices.LoadTipos(
				jQuery.proxy(this.onSuccessTipos, this),
				jQuery.proxy(this.onErrorTipos, this)
			);
		},
		
		onSuccessTipos: function (data) {
			var Tipos = data.results;
			var oModel = new sap.ui.model.json.JSONModel();
			oModel.setSizeLimit(99999);
			oModel.setData({
				Tipos: Tipos
			});
			this.getView().setModel(oModel, "TiposModel");
		},
		
		onErrorTipos: function () {
			MessageToast.show("Error al cargar los tipos de limitaciones técnicas.");
		},
		
		loadAlcance: function () {
			AlcanceServices.LoadAlcance(
				jQuery.proxy(this.onSuccessAlcances, this),
				jQuery.proxy(this.onErrorAlcances, this)
			);
		},
		
		onSuccessAlcances: function (data) {
			var AlcancesModel = data.results;
			var oModel = new sap.ui.model.json.JSONModel();
			oModel.setSizeLimit(99999);
			oModel.setData({
				AlcancesModel: AlcancesModel
			});
			this.getView().setModel(oModel, "AlcancesModel");
		},
		
		onErrorAlcances: function () {
			MessageToast.show("Error al cargar los alcances de las limitaciones técnicas.");
		},

		LoadEmpresa: function () {
			EmpresaServices.LoadEmpresa(
				jQuery.proxy(this.onSuccessEmpresa, this),
				jQuery.proxy(this.onErrorEmpresa, this)
			);
		},
		
		onSuccessEmpresa: function (data) {
			var EmpresaModel = data.results;
			var oModel = new sap.ui.model.json.JSONModel();
			oModel.setSizeLimit(99999);
			oModel.setData({
				EmpresaModel: EmpresaModel
			});
			this.getView().setModel(oModel, "EmpresaModel");
			var Empresa = EmpresaModel[0].Empresa;
			var Descripcion = EmpresaModel[0].Descripcion;
			if (Empresa === "999") {
				this.InitSociety();
			} else {
				this.getView().getModel("LimitacionesModel").getData().society = Descripcion;
				this.getView().getModel("LimitacionesModel").updateBindings(true);
				this.LoadEstaciones(Empresa);
			}
		},
		
		onErrorEmpresa: function () {
			MessageToast.show("Error al cargar las empresas");
		},
		
		InitModel: function () {
			var oModel = new sap.ui.model.json.JSONModel();
			oModel.setSizeLimit(99999);
			this.getView().setModel(oModel, "LimitacionesModel");

		},
		
		InitSociety: function () {
			this.dialog = new sap.m.Dialog({
				type: sap.m.DialogType.Message,
				title: "Seleción de Empresa",
				escapeHandler: function (oPromise) {
					oPromise.reject();
				},
				content: [
					new sap.m.VBox({
						items: [
							new sap.m.Label({
								text: "Seleccione la empresa en la cual realizará la limitación técnica:"
							}),
							new sap.m.ComboBox({
								change: [this.ValidateCombo, this],
								selectedKey: "{Society>/Code}",
								items: [
									new sap.ui.core.Item({
										key: "TRANSENER",
										text: "TRANSENER S.A."
									}),
									new sap.ui.core.Item({
										key: "TRANSBA",
										text: "TRANSBA S.A."
									})
								]
							})
						]
					})

				],
				buttons: [
					new sap.m.Button({
						icon: "sap-icon://save",
						type: sap.m.ButtonType.Emphasized,
						text: "Guardar",
						press: [this.onSelectedSociety, this]
					})
				]
			});
			var oModel = new sap.ui.model.json.JSONModel();
			oModel.setSizeLimit(99999);
			this.dialog.setModel(oModel, "Society");
			this.dialog.open();
		},
		
		onSelectedSociety: function () {
			var society = this.dialog.getModel("Society").getData().Code;
			if (society !== "" && typeof society !== "undefined") {
				this.getView().getModel("LimitacionesModel").getData().society = society;
				this.getView().getModel("LimitacionesModel").updateBindings(true);
				var Empresa = society === "TRANSENER" ? 100 : 300;
				this.LoadEstaciones(Empresa);
				this.dialog.close();
			} else {
				MessageBoxHelper.showAlert("Selección de Empresa", "Debe seleccionar una empresa.");
			}
		},
		
		ValidateCombo: function (oEvent) {
			var society = this.dialog.getModel("Society").getData().Code;
			if (society !== "") {
				oEvent.getSource().setValueState("None");
			} else {
				oEvent.getSource().setValueState("Error");
			}
		},
		
		LoadEstaciones: function (Empresa) {
			EstacionesServices.LoadEstaciones(Empresa,
				jQuery.proxy(this.onSuccessEstaciones, this),
				jQuery.proxy(this.onErrorEstaciones, this)
			);
		},
		
		onSuccessEstaciones: function (data) {
			var EstacionModel = data.results;
			var oModel = new sap.ui.model.json.JSONModel();
			oModel.setSizeLimit(99999);
			oModel.setData({
				EstacionModel: EstacionModel
			});
			this.getView().setModel(oModel, "EstacionModel");
		},
		
		onErrorEstaciones: function () {
			MessageToast.show("Error al cargar las estaciones.");
		},
		
		onSuccessEquipos: function (data) {
			var Equipos = data.results;
			var oModel = new sap.ui.model.json.JSONModel();
			oModel.setSizeLimit(99999);
			oModel.setData({
				Equipos: Equipos
			});
			this.getView().setModel(oModel, "EquiposModel");
		},
		
		onErrorEquipos: function () {
			MessageToast.show("Error al cargar los equipos.");
		},
		
		_onSaveLimitacion: function () {
			var viewModel = this.getView().getModel("LimitacionesModel").getData();
			var errorMessage = "";
			if (!viewModel.TipoLimit) {
				errorMessage += "El tipo de limitación técnica no debe estar vacío. \n\r";
			}
			if (!viewModel.Estacion) {
				errorMessage += "La estación no debe estar vacía. \n\r";
			}
			if (!viewModel.Equipo) {
				errorMessage += "El equipo no debe estar vacío. \n\r";
			}
			if (!viewModel.Alcance) {
				errorMessage += "El alcance no debe estar vacío. \n\r";
			}
			if (!viewModel.FechaInit) {
				errorMessage += "La fecha de inicio no debe estar vacía. \n\r";
			}
			if (!viewModel.FechaFin) {
				errorMessage += "La fecha de fin no debe estar vacía. \n\r";
			}
			if (!viewModel.Descripcion) {
				errorMessage += "La descripción no debe estar vacía. \n\r";
			}
			if (!viewModel.Causa){
				errorMessage += "La causa no debe estar vacía. \n\r";
			}
			if (errorMessage) {
				MessageBoxHelper.showAlert("Error al guardar.", errorMessage);
				return;
			}
			this.getView().getModel("LimitacionesModel").setProperty("/Busy", true);
			var Sociedad = "";
			if (viewModel.society === "TRANSENER") {
				Sociedad = "100";
			} else {
				Sociedad = "300";
			}
			var Limitacion = {
				"Idlimitacion": viewModel.TipoLimit + "9999",
				"Sociedad": Sociedad,
				"Tipolimitacion": viewModel.TipoLimit,
				"Alcance": viewModel.Alcance,
				"Estacion": viewModel.Estacion,
				"Equipo": viewModel.Equipo,
				"Fechainicio": new Date(viewModel.FechaInit),
				"Fechapfin": viewModel.FechaFin ? new Date(viewModel.FechaFin) : null,
				"Descripcion": viewModel.Descripcion,
				"Causa": viewModel.Causa,
				"Infnombre": viewModel.InformanteNombre,
				"Firmainf": viewModel.InformanteFirma,
				"Regnombre": viewModel.RegistranteNombre,
				"Firmareg": viewModel.RegistranteFirma,
				"Empresa": viewModel.society,
				"Equipoad": viewModel.Equipoad
			};
			LimitacionTecnicaServices.saveLimitacion(Limitacion,
				jQuery.proxy(this.onSuccessSave, this),
				jQuery.proxy(this.onErrorSave, this)
			);
		},
		
		onSuccessSave: function (data) {
			var token = this._fetchToken();
			this._startInstance(token, data.Idlimitacion);
		},
		
		onErrorSave: function () {
			MessageToast.show("Error al guardar la limitación técnica");
		},
		
		_fetchToken: function () {
			var token;
			$.ajax({
				url: "/bpmworkflowruntime/rest/v1/xsrf-token",
				method: "GET",
				async: false,
				headers: {
					"X-CSRF-Token": "Fetch"
				},
				success: function (result, xhr, data) {
					token = data.getResponseHeader("X-CSRF-Token");
				}
			});
			return token;
		},
		
		_startInstance: function (token, id) {
			var userData = this.getView().getModel("UserModel").getData();
			var oController = this;
			var formData = this.getView().getModel("LimitacionesModel").getData();
			var dateFormat = sap.ui.core.format.DateFormat.getDateTimeInstance({
				pattern: "dd/MM/yyyy"
			});
			formData.IdLimitacion = id || "";
			formData.dateInit = dateFormat.format(formData.FechaInit);
			formData.dateFin = dateFormat.format(formData.FechaFin);
			formData.email = userData.email;
			if (formData.Equipoad === undefined || formData.Equipoad === null) {
				formData.Equipoad = "";
			}
			$.ajax({
				url: "/bpmworkflowruntime/rest/v1/workflow-instances",
				method: "POST",
				async: false,
				contentType: "application/json",
				headers: {
					"X-CSRF-Token": token
				},
				data: JSON.stringify({
					definitionId: "wrflimitaciontecnica",
					context: formData
				}),
				success: function (result, xhr, data) {
					MessageBoxHelper.showAlert("Limitacion Tecnica", "Limitacion Tecnica Registrada Existosamente", function () {
						window.location.hash = "#Shell-home";
					});
					oController.getView().getModel("LimitacionesModel").setProperty("/Busy", false);
				}
			});
		},
		
		loadFirma: function () {
			FirmasUsuariosServices.loadSignature(
				jQuery.proxy(this.onSuccessFirmaCallback, this),
				jQuery.proxy(this.onErrorFirmaCallback, this)
			);
		},
		
		onSuccessFirmaCallback: function (data) {
			var oDataModel = this.getView().getModel("LimitacionesModel").getData();
			oDataModel.InformanteFirma = data.Firma;
			oDataModel.InformanteNombre = data.UserName;
			oDataModel.InformanteFecha = new Date();
			this.getView().getModel("LimitacionesModel").updateBindings(true);
		},
		
		onErrorFirmaCallback: function () {
			MessageToast.show("Error al cargar las firmas");
		},
		
		onSelectedStation: function () {
			var estatacion = this.getView().getModel("LimitacionesModel").getData().Estacion;
			EquiposServices.LoadEquipos(estatacion,
				jQuery.proxy(this.onSuccessEquipos, this),
				jQuery.proxy(this.onErrorEquipos, this)
			);
		}
		
	});
});