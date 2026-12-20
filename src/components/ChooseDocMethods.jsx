import CustomDrawer from './CustomDrawer'
import { Button } from '@mui/material'

const ChooseDocMethods = ({ open = false, onClose = () => { }, onTakePhoto, onUpload }) => {
    return (
        <CustomDrawer
            openDrawer={open}
            onClose={onClose}
        >
            <Button type="button" onClick={onTakePhoto}>
                Take a photo
            </Button>

            <Button type="button" onClick={onUpload}>
                Upload from file
            </Button>
        </CustomDrawer>
    )
}

export default ChooseDocMethods
