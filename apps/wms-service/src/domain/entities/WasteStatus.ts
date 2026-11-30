export default class WasteStatus {
  public code: string;
  public name: string;
  public isTransporter: boolean;
  public isTreatment: boolean;

  constructor(code: string, name: string, isTransporter: boolean, isTreatment: boolean) {
    this.code = code;
    this.name = name;
    this.isTransporter = isTransporter;
    this.isTreatment = isTreatment;
  }
}
