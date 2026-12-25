import account from '#pages/locales/es/account'
import activity from '#pages/locales/es/activity'
import task from '#pages/locales/es/annual-planning-task'
import asset from '#pages/locales/es/asset'
import assetInventory from '#pages/locales/es/asset-inventory'
import budgetSource from '#pages/locales/es/budget-source'
import dashboard from '#pages/locales/es/dashboard'
import dashboardAnnualCommitmentVsRealization from '#pages/locales/es/dashboard/dashboard-annual-commitment-vs-realization'
import dashboardAssetOwnershipInventory from '#pages/locales/es/dashboard/dashboard-asset-ownership-inventory'
import dashboardColdStorageCapacity from '#pages/locales/es/dashboard/dashboard-cold-storage-capacity'
import dashboardDiscard from '#pages/locales/es/dashboard/dashboard-discard'
import dashboardDownload from '#pages/locales/es/dashboard/dashboard-download-file'
import dashboardInventory from '#pages/locales/es/dashboard/dashboard-inventory'
import dashboardInventoryOverview from '#pages/locales/es/dashboard/dashboard-inventory-overview'
import dashboardMicroplanning from '#pages/locales/es/dashboard/dashboard-microplanning'
import dashboardOrder from '#pages/locales/es/dashboard/dashboard-order'
import dashboardReport from '#pages/locales/es/dashboard/dashboard-report'
import dashboardStock from '#pages/locales/es/dashboard/dashboard-stock'
import dashboardStockTaking from '#pages/locales/es/dashboard/dashboard-stock-taking'
import dashboardAssetTemperatureMonitoring from '#pages/locales/es/dashboard/dashboard-temperature-monitoring'
import dashboardMonitoringTransactions from '#pages/locales/es/dashboard/dashboard-transaction-monitoring'
import entity from '#pages/locales/es/entity'
import entityMaterialBulk from '#pages/locales/es/entity-material-bulk'
import forgot from '#pages/locales/es/forgot-password'
import population from '#pages/locales/es/global-settings/population'
import stock from '#pages/locales/es/inventory/stock'
import login from '#pages/locales/es/login'
import manufacturer from '#pages/locales/es/manufacturer'
import material from '#pages/locales/es/material'
import materialVolume from '#pages/locales/es/material-volume-management'
import order from '#pages/locales/es/order'
import orderCreate from '#pages/locales/es/order/OrderCreate'
import orderCentralDistribution from '#pages/locales/es/order/OrderCreateCentralDistribution'
import orderDistribution from '#pages/locales/es/order/OrderCreateDistribution'
import orderCreateRelocation from '#pages/locales/es/order/OrderCreateRelocation'
import orderCreateReturn from '#pages/locales/es/order/OrderCreateReturn'
import orderDetail from '#pages/locales/es/order/OrderDetail'
import orderList from '#pages/locales/es/order/OrderList'
import periodOfStockTaking from '#pages/locales/es/period-of-stock-taking'
import program from '#pages/locales/es/program'
import programPlan from '#pages/locales/es/program-plan'
import reconciliation from '#pages/locales/es/reconciliation'
import reconciliationDetail from '#pages/locales/es/reconciliation/ReconciliationDetail'
import reconciliationReport from '#pages/locales/es/report/reconciliation'
import stockBook from '#pages/locales/es/report/stock-book'
import userActivity from '#pages/locales/es/report/user-activity'
import stockOpname from '#pages/locales/es/stock-opname'
import user from '#pages/locales/es/user'

import navbar from '../../components/navbar/locales/es.json'
import annualCommitmentDetail from '../../pages/annual-commitment/detail/locales/es.json'
import annualCommitmentForm from '../../pages/annual-commitment/form/locales/es.json'
import annualCommitmentList from '../../pages/annual-commitment/list/locales/es.json'
import annualPlanningProcess from '../../pages/annual-planning-process/locales/es.json'
import annualPlanningSubstitution from '../../pages/annual-planning-substitution/locales/es.json'
import annualPlanningTargetGroup from '../../pages/annual-planning-target-group/locales/es.json'
import assetManagements from '../../pages/asset-managements/locales/es.json'
import monitoringDeviceInventory from '../../pages/asset-managements/monitoring-device-inventory/locales/es.json'
import monitoringDeviceInventoryDetail from '../../pages/asset-managements/monitoring-device-inventory/MonitoringDeviceInventoryDetail/locales/es.json'
import monitoringDeviceInventoryForm from '../../pages/asset-managements/monitoring-device-inventory/MonitoringDeviceInventoryForm/locales/es.json'
import monitoringDeviceInventoryList from '../../pages/asset-managements/monitoring-device-inventory/MonitoringDeviceInventoryList/locales/es.json'
import storageTemperatureMonitoring from '../../pages/asset-managements/storage-temperature-monitoring/locales/es.json'
import storageTemperatureMonitoringDetail from '../../pages/asset-managements/storage-temperature-monitoring/StorageTemperatureMonitoringDetail/locales/es.json'
import storageTemperatureMonitoringList from '../../pages/asset-managements/storage-temperature-monitoring/StorageTemperatureMonitoringList/locales/es.json'
import assetType from '../../pages/asset-type/locales/es.json'
import assetVendor from '../../pages/asset-vendor/locales/es.json'
import auditTrail from '../../pages/audit-trail/locales/es.json'
import coldStorageCapacity from '../../pages/cold-storage-capacity/locales/es.json'
import exportHistory from '../../pages/export-history/locales/es.json'
import programGlobalSettings from '../../pages/global-settings/program/locales/es.json'
import modelAsset from '../../pages/model-asset-management/locales/es.json'
import notification from '../../pages/notification/locales/es.json'
import disposalList from '../../pages/disposal/list-disposal/locales/es.json'
import distributionDisposal from '../../pages/disposal/distribution-disposal/locales/es.json'
import selfDisposal from '../../pages/self-disposal/locales/es.json'
import disposalInstruction from '../../pages/disposal-instruction/locales/es.json'
import disposalInstructionList from '../../pages/disposal-instruction/DisposalInstructionList/locales/es.json'
import disposalInstructionCreate from '../../pages/disposal-instruction/DisposalInstructionCreate/locales/es.json'
import disposalInstructionDetail from '../../pages/disposal-instruction/DisposalInstructionDetail/locales/es.json'
import pqs from '../../pages/pqs/locales/es.json'
import programPlanMaterialRatio from '../../pages/program-plan-material-ratio/locales/es.json'
import protocol from '../../pages/protocol/locales/es.json'
import lplpo from '../../pages/report/lplpo/locales/es.json'
import stockOpnameCreate from '../../pages/stock-opname/create/locales/es.json'
import transaction from '../../pages/transaction/locales/es.json'
import transactionCreate from '../../pages/transaction/TransactionCreate/locales/es.json'
import transactionCreateAddStock from '../../pages/transaction/TransactionCreate/TransactionAddStock/locales/es.json'
import transactionCreateConsumption from '../../pages/transaction/TransactionCreate/TransactionConsumption/locales/es.json'
import transactionList from '../../pages/transaction/TransactionList/locales/es.json'
import common from './common.json'

export default {
  account,
  annualCommitmentDetail,
  annualCommitmentForm,
  annualCommitmentList,
  annualPlanningTargetGroup,
  annualPlanningSubstitution,
  annualPlanningProcess,
  asset,
  assetType,
  assetInventory,
  assetVendor,
  common,
  activity,
  manufacturer,
  user,
  entity,
  material,
  materialVolume,
  navbar,
  login,
  budgetSource,
  pqs,
  entityMaterialBulk,
  forgot,
  order,
  orderList,
  orderDetail,
  orderCreate,
  orderCreateRelocation,
  orderDistribution,
  orderCreateReturn,
  orderCentralDistribution,
  periodOfStockTaking,
  program,
  programPlan,
  programPlanMaterialRatio,
  stock,
  stockOpname,
  transaction,
  transactionCreate,
  transactionList,
  transactionCreateAddStock,
  stockOpnameCreate,
  reconciliation,
  reconciliationDetail,
  reconciliationReport,
  transactionCreateConsumption,
  programGlobalSettings,
  notification,
  disposalList,
  distributionDisposal,
  selfDisposal,
  disposalInstruction,
  disposalInstructionList,
  disposalInstructionCreate,
  disposalInstructionDetail,
  dashboard,
  dashboardDownload,
  dashboardMicroplanning,
  dashboardMonitoringTransactions,
  dashboardAssetOwnershipInventory,
  dashboardAssetTemperatureMonitoring,
  dashboardStock,
  dashboardStockTaking,
  dashboardOrder,
  dashboardInventory,
  dashboardDiscard,
  dashboardReport,
  dashboardInventoryOverview,
  dashboardAnnualCommitmentVsRealization,
  dashboardColdStorageCapacity,
  assetManagements,
  modelAsset,
  userActivity,
  stockBook,
  exportHistory,
  monitoringDeviceInventory,
  monitoringDeviceInventoryDetail,
  monitoringDeviceInventoryForm,
  monitoringDeviceInventoryList,
  storageTemperatureMonitoring,
  storageTemperatureMonitoringDetail,
  storageTemperatureMonitoringList,
  protocol,
  coldStorageCapacity,
  population,
  task,
  lplpo,
  auditTrail,
}
