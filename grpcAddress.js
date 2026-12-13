import 'dotenv/config';

// GRPC_PORT may be a bare port ("50051") or a full address ("0.0.0.0:50051").
const raw = (process.env.GRPC_PORT || '50051').trim();
const isBarePort = /^\d+$/.test(raw);

export const grpcBindAddress = isBarePort ? `0.0.0.0:${raw}` : raw;
export const grpcClientAddress = isBarePort ? `localhost:${raw}` : raw;
