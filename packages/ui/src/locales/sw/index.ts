import account from '#pages/locales/sw/account'
import activity from '#pages/locales/sw/activity'
import task from '#pages/locales/sw/annual-planning-task'
import asset from '#pages/locales/sw/asset'
import assetInventory from '#pages/locales/sw/asset-inventory'
import budgetSource from '#pages/locales/sw/budget-source'
import dashboard from '#pages/locales/sw/dashboard'
import dashboardAnnualCommitmentVsRealization from '#pages/locales/sw/dashboard/dashboard-annual-commitment-vs-realization'
import dashboardAssetOwnershipInventory from '#pages/locales/sw/dashboard/dashboard-asset-ownership-inventory'
import dashboardColdStorageCapacity from '#pages/locales/sw/dashboard/dashboard-cold-storage-capacity'
import dashboardDiscard from '#pages/locales/sw/dashboard/dashboard-discard'
import dashboardDownload from '#pages/locales/sw/dashboard/dashboard-download-file'
import dashboardInventory from '#pages/locales/sw/dashboard/dashboard-inventory'
import dashboardInventoryOverview from '#pages/locales/sw/dashboard/dashboard-inventory-overview'
import dashboardMicroplanning from '#pages/locales/sw/dashboard/dashboard-microplanning'
import dashboardOrder from '#pages/locales/sw/dashboard/dashboard-order'
import dashboardReport from '#pages/locales/sw/dashboard/dashboard-report'
import dashboardStock from '#pages/locales/sw/dashboard/dashboard-stock'
import dashboardStockTaking from '#pages/locales/sw/dashboard/dashboard-stock-taking'
import dashboardAssetTemperatureMonitoring from '#pages/locales/sw/dashboard/dashboard-temperature-monitoring'
import dashboardMonitoringTransactions from '#pages/locales/sw/dashboard/dashboard-transaction-monitoring'
import entity from '#pages/locales/sw/entity'
import entityMaterialBulk from '#pages/locales/sw/entity-material-bulk'
import forgot from '#pages/locales/sw/forgot-password'
import population from '#pages/locales/sw/global-settings/population'
import stock from '#pages/locales/sw/inventory/stock'
import login from '#pages/locales/sw/login'
import manufacturer from '#pages/locales/sw/manufacturer'
import material from '#pages/locales/sw/material'
import materialVolume from '#pages/locales/sw/material-volume-management'
import order from '#pages/locales/sw/order'
import orderCreate from '#pages/locales/sw/order/OrderCreate'
import orderCentralDistribution from '#pages/locales/sw/order/OrderCreateCentralDistribution'
import orderDistribution from '#pages/locales/sw/order/OrderCreateDistribution'
import orderCreateRelocation from '#pages/locales/sw/order/OrderCreateRelocation'
import orderCreateReturn from '#pages/locales/sw/order/OrderCreateReturn'
import orderDetail from '#pages/locales/sw/order/OrderDetail'
import orderList from '#pages/locales/sw/order/OrderList'
import periodOfStockTaking from '#pages/locales/sw/period-of-stock-taking'
import program from '#pages/locales/sw/program'
import programPlan from '#pages/locales/sw/program-plan'
import reconciliation from '#pages/locales/sw/reconciliation'
import reconciliationDetail from '#pages/locales/sw/reconciliation/ReconciliationDetail'
import reconciliationReport from '#pages/locales/sw/report/reconciliation'
import stockBook from '#pages/locales/sw/report/stock-book'
import userActivity from '#pages/locales/sw/report/user-activity'
import stockOpname from '#pages/locales/sw/stock-opname'
import user from '#pages/locales/sw/user'

import navbar from '../../components/navbar/locales/sw.json'
import annualCommitmentDetail from '../../pages/annual-commitment/detail/locales/sw.json'
import annualCommitmentForm from '../../pages/annual-commitment/form/locales/sw.json'
import annualCommitmentList from '../../pages/annual-commitment/list/locales/sw.json'
import annualPlanningProcess from '../../pages/annual-planning-process/locales/sw.json'
import annualPlanningSubstitution from '../../pages/annual-planning-substitution/locales/sw.json'
import annualPlanningTargetGroup from '../../pages/annual-planning-target-group/locales/sw.json'
import assetManagements from '../../pages/asset-managements/locales/sw.json'
import monitoringDeviceInventory from '../../pages/asset-managements/monitoring-device-inventory/locales/sw.json'
import monitoringDeviceInventoryDetail from '../../pages/asset-managements/monitoring-device-inventory/MonitoringDeviceInventoryDetail/locales/sw.json'
import monitoringDeviceInventoryForm from '../../pages/asset-managements/monitoring-device-inventory/MonitoringDeviceInventoryForm/locales/sw.json'
import monitoringDeviceInventoryList from '../../pages/asset-managements/monitoring-device-inventory/MonitoringDeviceInventoryList/locales/sw.json'
import storageTemperatureMonitoring from '../../pages/asset-managements/storage-temperature-monitoring/locales/sw.json'
import storageTemperatureMonitoringDetail from '../../pages/asset-managements/storage-temperature-monitoring/StorageTemperatureMonitoringDetail/locales/sw.json'
import storageTemperatureMonitoringList from '../../pages/asset-managements/storage-temperature-monitoring/StorageTemperatureMonitoringList/locales/sw.json'
import assetType from '../../pages/asset-type/locales/sw.json'
import assetVendor from '../../pages/asset-vendor/locales/sw.json'
import auditTrail from '../../pages/audit-trail/locales/sw.json'
import coldStorageCapacity from '../../pages/cold-storage-capacity/locales/sw.json'
import exportHistory from '../../pages/export-history/locales/sw.json'
import programGlobalSettings from '../../pages/global-settings/program/locales/sw.json'
import modelAsset from '../../pages/model-asset-management/locales/sw.json'
import notification from '../../pages/notification/locales/sw.json'
import disposalList from '../../pages/disposal/list-disposal/locales/sw.json'
import distributionDisposal from '../../pages/disposal/distribution-disposal/locales/sw.json'
import selfDisposal from '../../pages/self-disposal/locales/sw.json'
import disposalInstruction from '../../pages/disposal-instruction/locales/sw.json'
import disposalInstructionList from '../../pages/disposal-instruction/DisposalInstructionList/locales/sw.json'
import disposalInstructionCreate from '../../pages/disposal-instruction/DisposalInstructionCreate/locales/sw.json'
import disposalInstructionDetail from '../../pages/disposal-instruction/DisposalInstructionDetail/locales/sw.json'
import pqs from '../../pages/pqs/locales/sw.json'
import programPlanMaterialRatio from '../../pages/program-plan-material-ratio/locales/sw.json'
import protocol from '../../pages/protocol/locales/sw.json'
import lplpo from '../../pages/report/lplpo/locales/sw.json'
import stockOpnameCreate from '../../pages/stock-opname/create/locales/sw.json'
import transaction from '../../pages/transaction/locales/sw.json'
import transactionCreate from '../../pages/transaction/TransactionCreate/locales/sw.json'
import transactionCreateAddStock from '../../pages/transaction/TransactionCreate/TransactionAddStock/locales/sw.json'
import transactionCreateConsumption from '../../pages/transaction/TransactionCreate/TransactionConsumption/locales/sw.json'
import transactionList from '../../pages/transaction/TransactionList/locales/sw.json'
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
