import { CgSpinnerTwo } from "react-icons/cg";

export {
	MdAudioFile as AudioFileIcon,
	MdDevices as ResolutionIcon,
	MdDriveFolderUpload as FolderUploadIcon,
	MdDriveFolderUpload as FolderOpenIcon,
	MdGraphicEq as GraphicEqIcon,
	MdHighQuality as QualityIcon,
	MdImage as ImageIcon,
	MdMovie as MovieIcon,
	MdMovieCreation as MovieCreationIcon,
	MdPhotoSizeSelectLarge as PhotoSizeIcon,
	MdPictureAsPdf as PdfIcon,
	MdRefresh as RefreshIcon,
	MdSettings as SettingsIcon,
	MdSpeed as SpeedIcon,
	MdStorage as StorageIcon,
	MdTimer as TimerIcon,
	MdTransform as TransformIcon,
	MdVideoFile as VideoFileIcon,
} from "react-icons/md";

export const Spinner = () => {
	return <CgSpinnerTwo className="w-10 h-10 animate-spin" />;
};
