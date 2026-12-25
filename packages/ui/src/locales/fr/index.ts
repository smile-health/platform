import account from '#pages/locales/fr/account'
import activity from '#pages/locales/fr/activity'
import task from '#pages/locales/fr/annual-planning-task'
import asset from '#pages/locales/fr/asset'
import assetInventory from '#pages/locales/fr/asset-inventory'
import budgetSource from '#pages/locales/fr/budget-source'
import dashboard from '#pages/locales/fr/dashboard'
import dashboardAnnualCommitmentVsRealization from '#pages/locales/fr/dashboard/dashboard-annual-commitment-vs-realization'
import dashboardAssetOwnershipInventory from '#pages/locales/fr/dashboard/dashboard-asset-ownership-inventory'
import dashboardColdStorageCapacity from '#pages/locales/fr/dashboard/dashboard-cold-storage-capacity'
import dashboardDiscard from '#pages/locales/fr/dashboard/dashboard-discard'
import dashboardDownload from '#pages/locales/fr/dashboard/dashboard-download-file'
import dashboardInventory from '#pages/locales/fr/dashboard/dashboard-inventory'
import dashboardInventoryOverview from '#pages/locales/fr/dashboard/dashboard-inventory-overview'
import dashboardMicroplanning from '#pages/locales/fr/dashboard/dashboard-microplanning'
import dashboardOrder from '#pages/locales/fr/dashboard/dashboard-order'
import dashboardReport from '#pages/locales/fr/dashboard/dashboard-report'
import dashboardStock from '#pages/locales/fr/dashboard/dashboard-stock'
import dashboardStockTaking from '#pages/locales/fr/dashboard/dashboard-stock-taking'
import dashboardAssetTemperatureMonitoring from '#pages/locales/fr/dashboard/dashboard-temperature-monitoring'
import dashboardMonitoringTransactions from '#pages/locales/fr/dashboard/dashboard-transaction-monitoring'
import entity from '#pages/locales/fr/entity'
import entityMaterialBulk from '#pages/locales/fr/entity-material-bulk'
import forgot from '#pages/locales/fr/forgot-password'
import population from '#pages/locales/fr/global-settings/population'
import stock from '#pages/locales/fr/inventory/stock'
import login from '#pages/locales/fr/login'
import manufacturer from '#pages/locales/fr/manufacturer'
import material from '#pages/locales/fr/material'
import materialVolume from '#pages/locales/fr/material-volume-management'
import order from '#pages/locales/fr/order'
import orderCreate from '#pages/locales/fr/order/OrderCreate'
import orderCentralDistribution from '#pages/locales/fr/order/OrderCreateCentralDistribution'
import orderDistribution from '#pages/locales/fr/order/OrderCreateDistribution'
import orderCreateRelocation from '#pages/locales/fr/order/OrderCreateRelocation'
import orderCreateReturn from '#pages/locales/fr/order/OrderCreateReturn'
import orderDetail from '#pages/locales/fr/order/OrderDetail'
import orderList from '#pages/locales/fr/order/OrderList'
import periodOfStockTaking from '#pages/locales/fr/period-of-stock-taking'
import program from '#pages/locales/fr/program'
import programPlan from '#pages/locales/fr/program-plan'
import reconciliation from '#pages/locales/fr/reconciliation'
import reconciliationDetail from '#pages/locales/fr/reconciliation/ReconciliationDetail'
import reconciliationReport from '#pages/locales/fr/report/reconciliation'
import stockBook from '#pages/locales/fr/report/stock-book'
import userActivity from '#pages/locales/fr/report/user-activity'
import stockOpname from '#pages/locales/fr/stock-opname'
import user from '#pages/locales/fr/user'

import navbar from '../../components/navbar/locales/fr.json'
import annualCommitmentDetail from '../../pages/annual-commitment/detail/locales/fr.json'
import annualCommitmentForm from '../../pages/annual-commitment/form/locales/fr.json'
import annualCommitmentList from '../../pages/annual-commitment/list/locales/fr.json'
import annualPlanningProcess from '../../pages/annual-planning-process/locales/fr.json'
import annualPlanningSubstitution from '../../pages/annual-planning-substitution/locales/fr.json'
import annualPlanningTargetGroup from '../../pages/annual-planning-target-group/locales/fr.json'
import assetManagements from '../../pages/asset-managements/locales/fr.json'
import monitoringDeviceInventory from '../../pages/asset-managements/monitoring-device-inventory/locales/fr.json'
import monitoringDeviceInventoryDetail from '../../pages/asset-managements/monitoring-device-inventory/MonitoringDeviceInventoryDetail/locales/fr.json'
import monitoringDeviceInventoryForm from '../../pages/asset-managements/monitoring-device-inventory/MonitoringDeviceInventoryForm/locales/fr.json'
import monitoringDeviceInventoryList from '../../pages/asset-managements/monitoring-device-inventory/MonitoringDeviceInventoryList/locales/fr.json'
import storageTemperatureMonitoring from '../../pages/asset-managements/storage-temperature-monitoring/locales/fr.json'
import storageTemperatureMonitoringDetail from '../../pages/asset-managements/storage-temperature-monitoring/StorageTemperatureMonitoringDetail/locales/fr.json'
import storageTemperatureMonitoringList from '../../pages/asset-managements/storage-temperature-monitoring/StorageTemperatureMonitoringList/locales/fr.json'
import assetType from '../../pages/asset-type/locales/fr.json'
import assetVendor from '../../pages/asset-vendor/locales/fr.json'
import auditTrail from '../../pages/audit-trail/locales/fr.json'
import coldStorageCapacity from '../../pages/cold-storage-capacity/locales/fr.json'
import exportHistory from '../../pages/export-history/locales/fr.json'
import programGlobalSettings from '../../pages/global-settings/program/locales/fr.json'
import modelAsset from '../../pages/model-asset-management/locales/fr.json'
import notification from '../../pages/notification/locales/fr.json'
import disposalList from '../../pages/disposal/list-disposal/locales/fr.json'
import distributionDisposal from '../../pages/disposal/distribution-disposal/locales/fr.json'
import selfDisposal from '../../pages/self-disposal/locales/fr.json'
import disposalInstruction from '../../pages/disposal-instruction/locales/fr.json'
import disposalInstructionList from '../../pages/disposal-instruction/DisposalInstructionList/locales/fr.json'
import disposalInstructionCreate from '../../pages/disposal-instruction/DisposalInstructionCreate/locales/fr.json'
import disposalInstructionDetail from '../../pages/disposal-instruction/DisposalInstructionDetail/locales/fr.json'
import pqs from '../../pages/pqs/locales/fr.json'
import programPlanMaterialRatio from '../../pages/program-plan-material-ratio/locales/fr.json'
import protocol from '../../pages/protocol/locales/fr.json'
import lplpo from '../../pages/report/lplpo/locales/fr.json'
import stockOpnameCreate from '../../pages/stock-opname/create/locales/fr.json'
import transaction from '../../pages/transaction/locales/fr.json'
import transactionCreate from '../../pages/transaction/TransactionCreate/locales/fr.json'
import transactionCreateAddStock from '../../pages/transaction/TransactionCreate/TransactionAddStock/locales/fr.json'
import transactionCreateConsumption from '../../pages/transaction/TransactionCreate/TransactionConsumption/locales/fr.json'
import transactionList from '../../pages/transaction/TransactionList/locales/fr.json'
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
