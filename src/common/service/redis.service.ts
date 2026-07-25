import { Inject, Injectable } from "@nestjs/common";
import type{ RedisClientType } from "@redis/client";
import { Types } from "mongoose";


@Injectable()
export class RedisService {
  constructor(@Inject("Redis_Client")private _clinet:RedisClientType) {}

  async set(
    key: string,
    value: string | number | object,
    expire?: number
  ) {
    const options =
      expire && expire > 0 ? { EX: Math.floor(expire) } : undefined;

    if (typeof value === "object" && value !== null) {
      value = JSON.stringify(value);
    }

    return await this._clinet.set(key.toString(), value.toString(), options);
  }

  async get(key: string) {
    return await this._clinet.get(key);
  }

  // async mget(keys: string[]) {
  //   return await this._clinet.mGet(keys);
  // }

  async del(key: string) {
    return await this._clinet.del(key);
  }

  async exists(key: string) {
    return await this._clinet.exists(key);
  }

  async expire(key: string, expire: number) {
    return await this._clinet.expire(key, expire);
  }

  async ttl(key: string) {
    return await this._clinet.ttl(key);
  }

  async persist(key: string) {
    return await this._clinet.persist(key);
  }
  async countSet(key:string): Promise<number>{
    return await this._clinet.sCard(key)
  }

  async update(
    key: string,
    value: string | number | object
  ) {
    if (!(await this.exists(key))) {
      return false;
    }

    await this.set(key, value);

    return true;
  }

  async inc(key: string) {
    return await this._clinet.incr(key);
  }

  async decr(key: string) {
    return await this._clinet.decr(key);
  }

  blockListTokenId(userId: string, tokenId: string) {
    return `blackList::${userId}::${tokenId}`;
  }

  getOTPkey(email: string, type: string) {
    return `otp::${email}::${type}`;
  }

  getOTPReqNOkey(email: string, type: string) {
    return `otp::${email}::${type}::NO`;
  }

  getOTPReqBlockkey(email: string, type: string) {
    return `otp::${email}::${type}::blocked`;
  }

  get2FALoginKey(email: string, type: string) {
    return `otp::${email}::${type}`;
  }

  get2FaOtpKey(email: string) {
    return `2fa::${email}`;
  }

  confirmEmailKey(email: string) {
    return `confirmEmail::${email}`;
  }

  getFcmKey(userId:Types.ObjectId|string){
    return `fcm::${userId}`;
  }
  async addFcmTokenToset(userId:Types.ObjectId|string,token:string){
    return  await this._clinet.sAdd(this.getFcmKey(userId),token)
  }
  async getMemberFcmToken(userId:Types.ObjectId|string){
    return await this._clinet.sMembers(this.getFcmKey(userId))
  }
   getSocketTOKey(userId:Types.ObjectId|string){
    return `SocketID::${userId}`;
  }
  async addSocketIoIDToSet(userId:Types.ObjectId|string,SocketId:string){
    return  await this._clinet.sAdd(this.getSocketTOKey(userId),SocketId)
  }
    async removeSocketIoIDToSet(userId:Types.ObjectId|string,SocketId:string){
    return  await this._clinet.sRem(this.getSocketTOKey(userId),SocketId)
  }
  async getMemberSocketIoIds(userId:Types.ObjectId|string){
    return await this._clinet.sMembers(this.getSocketTOKey(userId))
  }
  async removeFcmToken(userId: Types.ObjectId | string, token: string) {
  return await this._clinet.sRem(this.getFcmKey(userId), token);
}
async addActiveUser(userId: Types.ObjectId | string) {
  return  this._clinet.sAdd("active:users", userId.toString());
  
}
async removeActiveUser(userId: string) {
  return this._clinet.sRem("active:users", userId.toString());
}
}

