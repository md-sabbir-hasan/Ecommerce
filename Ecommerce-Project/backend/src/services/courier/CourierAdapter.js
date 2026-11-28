// src/services/courier/CourierAdapter.js — Base interface for courier provider adapters

export class CourierAdapter {
  constructor(name) {
    this.name = name;
  }

  isConfigured() {
    throw new Error(`${this.name}: isConfigured() not implemented`);
  }

  // eslint-disable-next-line no-unused-vars
  async createParcel(order) {
    throw new Error(`${this.name}: createParcel() not implemented`);
  }

  // eslint-disable-next-line no-unused-vars
  async getStatus(identifier) {
    throw new Error(`${this.name}: getStatus() not implemented`);
  }

  async checkBalance() {
    throw new Error(`${this.name}: checkBalance() not implemented`);
  }
}
