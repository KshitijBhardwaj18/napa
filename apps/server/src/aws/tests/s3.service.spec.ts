import { Test, TestingModule } from '@nestjs/testing';
import { S3Service } from '../services/s3.service';
import { S3Client, PutObjectCommand, DeleteObjectCommand } from '@aws-sdk/client-s3';

jest.mock('../../common/config', () => ({
  config: {
    s3: {
      region: 'us-east-1',
      accessKeyId: 'test',
      secretAccessKey: 'test',
      bucketName: 'test-bucket',
    },
  },
}));

jest.mock('@aws-sdk/client-s3');

describe('S3Service', () => {
  let service: S3Service;
  let s3ClientMock: jest.Mocked<S3Client>;

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [S3Service],
    }).compile();

    service = module.get<S3Service>(S3Service);
    s3ClientMock = (S3Client as unknown as jest.Mock).mock.instances[0] as jest.Mocked<S3Client>;
  });

  describe('uploadFile', () => {
    it('should upload a file and return url', async () => {
      s3ClientMock.send.mockResolvedValueOnce({} as never);

      const file = { buffer: Buffer.from('test'), mimetype: 'image/png' } as unknown as Express.Multer.File;
      const result = await service.uploadFile(file, 'folder', 'file.png');

      expect(result).toEqual({
        key: 'folder/file.png',
        url: 'https://test-bucket.s3.us-east-1.amazonaws.com/folder/file.png',
      });
      expect(PutObjectCommand).toHaveBeenCalledWith({
        Bucket: 'test-bucket',
        Key: 'folder/file.png',
        Body: file.buffer,
        ContentType: file.mimetype,
      });
      // eslint-disable-next-line @typescript-eslint/unbound-method
      expect(s3ClientMock.send).toHaveBeenCalled();
    });
  });

  describe('deleteFile', () => {
    it('should delete a file', async () => {
      s3ClientMock.send.mockResolvedValueOnce({} as never);

      await service.deleteFile('folder/file.png');

      expect(DeleteObjectCommand).toHaveBeenCalledWith({
        Bucket: 'test-bucket',
        Key: 'folder/file.png',
      });
      // eslint-disable-next-line @typescript-eslint/unbound-method
      expect(s3ClientMock.send).toHaveBeenCalled();
    });
  });
});
