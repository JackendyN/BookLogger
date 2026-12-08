package desertzero.booklogger.service;

import com.cloudinary.Cloudinary;
import com.cloudinary.utils.ObjectUtils;
import desertzero.booklogger.service.dto.ImageInformationDTO;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.Map;

@Service
public class CoverService {

    private final Cloudinary cloudinary;

    public CoverService(Cloudinary cloudinary) {
        this.cloudinary = cloudinary;
    }

    public ImageInformationDTO uploadCover(MultipartFile file) throws IOException {
        Map uploadResult = cloudinary.uploader().upload(
            file.getBytes(),
            ObjectUtils.emptyMap()
        );
        return new ImageInformationDTO(
            uploadResult.get("secure_url").toString(),
            uploadResult.get("public_id").toString()
        );
    }

    public void deleteCover(String publicId) throws IOException {
        cloudinary.uploader().destroy(
            publicId,
            ObjectUtils.asMap("invalidate", true)
        );
    }

}
