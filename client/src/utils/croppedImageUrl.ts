import noImage from '../assets/noImage.png';
// Crop an image to 600x400
const croppedImageUrl  = (url : string) => {
    if (!url) return noImage;
    const index = url.indexOf('media/') + 'media/'.length; // Find the start index after media/ in the url
    return url.slice(0, index) + 'crop/600/400/' + url.slice(index);  // Make a new url with crop/600/400/ added
}


export default croppedImageUrl;