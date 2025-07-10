import * as d3 from 'd3';
import * as topojson from 'topojson';
import { geoRobinson } from 'd3-geo-projection';

// Setup dimensions
const width = window.innerWidth;
const height = window.innerHeight;

// Create SVG
const svg = d3.select('#map-container')
    .append('svg')
    .attr('width', width)
    .attr('height', height);

const g = svg.append('g');

// Projection setup
const projection = geoRobinson()
    .scale(Math.min(width / 6, height / 3))
    .translate([width / 2, height / 2]);

const path = d3.geoPath().projection(projection);

// Tooltip setup
const tooltip = d3.select('#tooltip');

// Zoom behavior
const zoom = d3.zoom()
    .scaleExtent([1, 8])
    .on('zoom', (event) => g.attr('transform', event.transform));

svg.call(zoom);

// Zoom controls
document.getElementById('zoom-in').addEventListener('click', () => {
    svg.transition().duration(300).call(zoom.scaleBy, 1.5);
});

document.getElementById('zoom-out').addEventListener('click', () => {
    svg.transition().duration(300).call(zoom.scaleBy, 0.75);
});

document.getElementById('reset').addEventListener('click', () => {
    svg.transition().duration(300).call(zoom.transform, d3.zoomIdentity);
});

// Load map data
d3.json('https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json')
    .then(worldData => {
        document.getElementById('loading').style.display = 'none';
        const countries = topojson.feature(worldData, worldData.objects.countries);
        
        // Draw countries
        g.selectAll('path')
            .data(countries.features)
            .join('path')
            .attr('class', 'country')
            .attr('d', path)
            .on('mouseover', function(event, d) {
                d3.select(this).attr('fill', '#2E7D32');
                tooltip
                    .style('opacity', 1)
                    .html(`<strong>${d.properties.name}</strong>`)
                    .style('left', (event.pageX + 10) + 'px')
                    .style('top', (event.pageY - 28) + 'px');
            })
            .on('mouseout', function() {
                d3.select(this).attr('fill', null);
                tooltip.style('opacity', 0);
            });
        
        // Country borders
        g.append('path')
            .datum(topojson.mesh(worldData, worldData.objects.countries, (a, b) => a !== b))
            .attr('fill', 'none')
            .attr('stroke', '#fff')
            .attr('stroke-width', '0.5px')
            .attr('d', path);
    })
    .catch(error => {
        console.error('Error loading map data:', error);
        document.getElementById('loading').textContent = 'Error loading map data. Please try again later.';
    });

// Handle window resize
let resizeTimer;
window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
        const newWidth = window.innerWidth;
        const newHeight = window.innerHeight;
        
        svg.attr('width', newWidth).attr('height', newHeight);
        projection
            .scale(Math.min(newWidth / 6, newHeight / 3))
            .translate([newWidth / 2, newHeight / 2]);
        
        g.selectAll('path').attr('d', path);
    }, 100);
});