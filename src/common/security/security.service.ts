import { Injectable } from "@nestjs/common";

import { compare, hash } from "bcrypt";



import CryptoJS from "crypto-js";

import { ConfigService } from "@nestjs/config";

@Injectable()
export class SecurityService {

    constructor(private configService: ConfigService) { }


    async hashOperation({ plainText, rounds = Number(this.configService.get<string>("SALT_ROUND")) }: { plainText: string, rounds?: number }) {
        return hash(plainText, rounds)

    }
    async compareOperation({ plainValue, hashValue }: { plainValue: string, hashValue: string }) {
        return await compare(plainValue, hashValue);
    }
    encrptionData({ data, key = this.configService.get<string>("ENCRYPTION_KEY")!  }: { data: string, key?: string }) {
        const result = CryptoJS.AES.encrypt(data, key).toString();
        return result;
    }
    decrptionData({ value, key = this.configService.get<string>("ENCRYPTION_KEY") as string }: { value: string, key: string }) {
        const result = CryptoJS.AES.decrypt(value, key);

        const originalData = result.toString(CryptoJS.enc.Utf8);
        return originalData;
    }



}